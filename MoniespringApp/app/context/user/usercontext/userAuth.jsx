import { account, databases } from "../../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import { Query } from "appwrite";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  navigationRef,
  resetRoot,
} from "../../../navigation/NavigationService";

import {
  fetchDeviceInfo,
  getCurrentSessionId,
} from "../../../auth/sessions/lib/deviceService";

import {
  enforceSingleDevice,
  upsertUserSession as serverUpsertUserSession,
  markSessionInactive as serverMarkSessionInactive,
} from "../../../auth/sessions/lib/sessionFunction";

/**
 * verifyUserLogin(identifier)
 * - Pure lookup in your users collection (no auth required)
 */

export const verifyUserLogin = async (identifier, opts = {}) => {
  // opts currently unused — kept for future forceRefresh behavior
  let queries = [];

  if ((identifier || "").includes("@")) {
    queries.push(Query.equal("email", identifier.trim().toLowerCase()));
  } else {
    const cleaned = (identifier || "").replace(/\D/g, "");
    const possibleNumbers = new Set();

    if (cleaned.length === 10) possibleNumbers.add(cleaned);
    if (cleaned.length === 11 && cleaned.startsWith("0")) {
      possibleNumbers.add(cleaned.slice(1));
      possibleNumbers.add("234" + cleaned.slice(1));
    }
    if (cleaned.length === 10) {
      possibleNumbers.add("234" + cleaned);
    }

    const phoneQueries = Array.from(possibleNumbers).map((num) =>
      Query.equal("phone", num)
    );

    queries =
      phoneQueries.length === 1 ? phoneQueries : [Query.or(phoneQueries)];
  }

  try {
    const result = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      queries
    );

    if (result.total === 0) {
      throw new Error("No user found with that email or phone number");
    }

    const foundUser = result.documents[0];

    return {
      ...foundUser,
      usersDocId: foundUser.$id,
    };
  } catch (err) {
    if (err.message?.includes("Network request failed")) {
      throw new Error("Network request failed");
    }
    throw new Error(err.message || "Unknown error during login");
  }
};

/**
 * login(identifier, passcodeHash, getCurrentUserFn)
 * - verifies user exists
 * - creates authenticated session
 * - enforces single-device (best-effort) via server function
 * - persists sessionId to users collection
 * - creates/updates userSessions record with device metadata via server function
 * - refreshes local state via getCurrentUserFn()
 */

let isLoginExecuting = false;

export const login = async (
  identifier,
  passcodeHash,
  getCurrentUserFn,
  deferUserRefresh = false,
  forceNewSession = false
) => {
  if (isLoginExecuting) return;
  isLoginExecuting = true;

  try {
    console.log("[login] start:", identifier);

    // 1️⃣ Validate user
    const foundUser = await verifyUserLogin(identifier);
    if (!foundUser) throw new Error("User not found by verifyUserLogin");

    // 2️⃣ Active-session handling (skip if forced)
    if (!forceNewSession) {
      const userId = foundUser.appwriteId || foundUser.$id;

      // ——— A. SERVER AUTHORITATIVE CHECK ———
      // ——— A. SERVER AUTHORITATIVE CHECK ———
      let dry = null;
      try {
        dry = await enforceSingleDevice(userId, null, { dryRun: true });
      } catch (_) {
        dry = null; // server unreachable → fallback later
      }

      if (
        dry &&
        ((dry.deleted && dry.deleted.length > 0) ||
          (dry.remainingSessionsCount && dry.remainingSessionsCount > 0))
      ) {
        console.log(
          "[login] ACTIVE SESSION DETECTED — SOURCE: SERVER CHECK",
          dry
        );

        const err = new Error("ACTIVE_SESSION_DETECTED");
        err.meta = {
          source: "server",
          existingSessionId: dry.remainingSessions?.[0]?.sessionId || null,
          userIdentifier: identifier,
          passcodeHash,
        };
        throw err;
      }

      // ——— B. CLIENT FALLBACK (only if server didn’t detect properly) ———
      let existingSessionId = foundUser.sessionId;
      if (!existingSessionId) {
        try {
          existingSessionId = await getCurrentSessionId();
        } catch (_) {}
      }

      if (existingSessionId) {
        const err = new Error("ACTIVE_SESSION_DETECTED");
        err.meta = {
          existingSessionId,
          userIdentifier: identifier,
          passcodeHash,
        };
        throw err;
      }
    }

    // 3️⃣ Normalize phone for Appwrite password
    let phone = String(foundUser.phone || "").replace(/\D/g, "");
    if (phone.length === 11 && phone.startsWith("0"))
      phone = `234${phone.slice(1)}`;
    else if (phone.length === 10) phone = `234${phone}`;

    const password = `${phone}-${passcodeHash}`;

    // 4️⃣ Appwrite email session
    await account.createEmailPasswordSession(foundUser.email, password);
    await AsyncStorage.setItem("has_just_logged_in", "true");

    // 5️⃣ Enforce single-device AFTER login
    let currentSessionId = null;
    let sessionObj = null;
    try {
      sessionObj = await account.getSession("current").catch(() => null);
      currentSessionId = sessionObj?.$id || (await getCurrentSessionId());

      if (currentSessionId) {
        await enforceSingleDevice(
          foundUser.appwriteId || foundUser.$id,
          currentSessionId
        );
      }
    } catch (e) {
      console.warn(
        "[login] enforceSingleDevice post-login failed:",
        e?.message
      );
      currentSessionId = await getCurrentSessionId().catch(() => null);
    }

    // 6️⃣ Update user document with new sessionId
    if (currentSessionId && foundUser?.$id) {
      try {
        await databases.updateDocument(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          foundUser.$id,
          { sessionId: currentSessionId }
        );
      } catch (e) {
        console.warn("[login] updateDocument FAILED:", e?.message);
      }

      // 6b — record session on server
      try {
        const deviceInfo = await fetchDeviceInfo();
        await serverUpsertUserSession({
          userDocId: foundUser.$id,
          appwriteId: foundUser.appwriteId || null,
          sessionId: currentSessionId,
          deviceInfo,
          sessionMeta: {
            ip: sessionObj?.ip || null,
            countryName: sessionObj?.countryName || sessionObj?.country || null,
          },
        });
      } catch (e) {
        console.warn("[login] upsert session failed:", e?.message);
      }
    }

    // 7️⃣ Refresh user if needed
   
    if (!deferUserRefresh && typeof getCurrentUserFn === "function") {
      console.log("[login] refreshing user immediately");
      await getCurrentUserFn();
    } else {
      console.log("[login] user refresh deferred — closeModal will handle it");
    }
    console.log("[login] ✔ complete");
  } catch (err) {
    // bubble up active-session error
    if (err?.message === "ACTIVE_SESSION_DETECTED") throw err;

    if (
      err?.message?.includes("Network") ||
      err?.message?.includes("Network request failed")
    ) {
      throw new Error("Network request failed. Please check your connection.");
    }

    throw new Error(
      "Invalid credentials. Please check your email/phone and passcode."
    );
  } finally {
    isLoginExecuting = false;
  }
};

/**
 * logout(...)
 * - best-effort: clear sessionId on users doc while still authenticated
 * - mark session inactive in userSessions collection via server function
 * - delete session after clearing sessionId
 * - clear local app state
 */

// logout.js (or wherever)
export const logout = async (
  setUser,
  setNinProfile,
  setBvnProfile,
  setAvatar,
  setUserProfile,
  // optional resets (recommended to pass from UserProvider)
  options = {}
) => {
  const {
    resetAllLocal /* function */,
    resetWalletRedux /* fn or redux dispatch wrapper */,
  } = options || {};

  try {
    // --- existing best-effort session clear & server marks (unchanged) ---
    try {
      const acc = await account.get(); // may throw if not authenticated
      const appwriteId = acc?.$id || acc?.id || null;
      if (appwriteId) {
        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("appwriteId", appwriteId)]
        );
        if (res && res.documents && res.documents.length > 0) {
          const usersDoc = res.documents[0];
          try {
            await databases.updateDocument(
              APPWRITE_DATABASE_ID,
              APPWRITE_USERS_COLLECTION_ID,
              usersDoc.$id,
              { sessionId: null }
            );
            console.log("[logout] cleared sessionId on users doc");
          } catch (updateErr) {
            console.warn(
              "[logout] failed to clear sessionId on users doc (non-fatal):",
              updateErr?.message || updateErr
            );
          }
        }
      }
    } catch (clearErr) {
      console.warn(
        "[logout] could not clear sessionId before deleting session (best-effort):",
        clearErr?.message || clearErr
      );
    }

    let usersDocId = null;
    try {
      const acc = await account.get().catch(() => null);
      const appwriteId = acc?.$id || null;
      if (appwriteId) {
        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("appwriteId", appwriteId)]
        );
        if (res?.documents?.length) usersDocId = res.documents[0].$id;
      }
    } catch (e) {
      console.warn(
        "Could not resolve usersDocId (continuing):",
        e?.message || e
      );
    }

    try {
      if (usersDocId) {
        await serverMarkSessionInactive({ userDocId: usersDocId });
      } else {
        const currentSessionId = await getCurrentSessionId();
        if (currentSessionId) {
          await serverMarkSessionInactive({ sessionId: currentSessionId });
        }
      }
      console.log("[logout] Marked session inactive via server");
    } catch (e) {
      console.warn(
        "serverMarkSessionInactive (non-fatal) error:",
        e?.message || e
      );
    }

    try {
      await account.deleteSession("current");
    } catch (e) {
      console.warn(
        "account.deleteSession failed (continuing):",
        e?.message || e
      );
    }

    try {
      await AsyncStorage.removeItem("has_just_logged_in");
    } catch (e) {
      console.warn(
        "[logout] failed to remove AsyncStorage flag:",
        e?.message || e
      );
    }

    // --- Clear in-memory state (existing setters) ---
    setUser(null);
    setNinProfile({
      nin: null,
      first_name: null,
      middle_name: null,
      surname: null,
      gender: null,
      dob: null,
      photo: null,
    });

    setBvnProfile({
      bvn: null,
      first_name: null,
      middle_name: null,
      surname: null,
      gender: null,
      dob: null,
      phone: null,
      userId: null,
    });

    setAvatar(null);
    setUserProfile({
      email: null,
      mobile: null,
      address: null,
      state: null,
      lga: null,
      city: null,
      politicalExposed: false,
      politicalPeriod: null,
      politicalTitle: null,
    });

    try {
      if (typeof resetAllLocal === "function") {
        // this will call your useUserState.resetAll()
        resetAllLocal();
      }
    } catch (e) {
      console.warn("[logout] resetAllLocal failed (non-fatal):", e);
    }

    try {
      if (typeof resetWalletRedux === "function") {
        await resetWalletRedux();
      }
    } catch (e) {
      console.warn("[logout] resetWalletRedux failed (non-fatal):", e);
    }

    // Reset navigation (unchanged)
    if (navigationRef.isReady()) {
      resetRoot([{ name: "SplashScreen", params: { nextRoute: "Tabs" } }]);
    } else {
      console.warn("Navigation not ready for logout reset. Waiting...");
      const unsubscribe = navigationRef.addListener("state", () => {
        if (navigationRef.isReady()) {
          resetRoot([{ name: "SplashScreen", params: { nextRoute: "Tabs" } }]);
          unsubscribe();
        }
      });
      return () => unsubscribe();
    }
  } catch (err) {
    console.error("logout error (unexpected):", err?.message || err);
    throw err;
  }
};
