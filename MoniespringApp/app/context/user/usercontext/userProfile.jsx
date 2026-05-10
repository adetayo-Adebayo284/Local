import { account, databases } from "../../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import { Query } from "appwrite";
import {
  normalizeGender,
  normalizeDob,
  getAvatarByGender,
  computeTierFromDoc,
} from "../hooks/userHelpers";

// userProfile.js — add this new function (non-mutating fetch)
export const fetchCurrentUserData = async () => {
  try {
    const currentUser = await account.get();

    const prefsMobile = currentUser?.prefs?.mobile ?? null;
    const formattedPrefsMobile =
      typeof prefsMobile === "string"
        ? prefsMobile.startsWith("+234")
          ? prefsMobile
          : "0" + prefsMobile
        : null;

    const userDocs = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      [Query.equal("email", currentUser.email)]
    );

    if (userDocs?.documents?.length > 0) {
      const userDoc = userDocs.documents[0];
      const genderNormalized = normalizeGender(userDoc.gender) || "";
      const dobNormalized = normalizeDob(userDoc.dob || "") || null;

      const profile = {
        ...currentUser,
        ...userDoc,
        usersDocId: userDoc.$id,
        appwriteId: currentUser.$id,
        userPaymentPin: userDoc.userPaymentPin || "",
        userTier: Number(userDoc.userTier ?? 0),
        mobile:
          userDoc.mobile ??
          userDoc.phone ??
          formattedPrefsMobile ??
          currentUser?.phone ??
          null,
        phone: userDoc.phone ?? userDoc.mobile ?? currentUser?.phone ?? null,
      };

      const prefsAvatar = currentUser?.prefs?.avatar;
      const avatar = prefsAvatar
        ? { uri: prefsAvatar }
        : getAvatarByGender(genderNormalized);

      return { profile, ninDoc: userDoc, bvnDoc: userDoc, avatar };
    } else {
      const minimal = {
        ...currentUser,
        userTier: 0,
        mobile: formattedPrefsMobile ?? currentUser?.phone ?? null,
        phone: currentUser?.phone ?? null,
        usersDocId: null,
        appwriteId: currentUser.$id,
      };
      return { profile: minimal, ninDoc: null, bvnDoc: null, avatar: null };
    }
  } catch {
    return null;
  }
};

/**
 * getCurrentUser
 * - populates setUser, setUserProfile, setNinProfile, setBvnProfile, setAvatar
 */
// Replace the existing getCurrentUser function with this:
export const getCurrentUser = async (
  setUser,
  setUserProfile,
  setNinProfile,
  setBvnProfile,
  setAvatar,
  setLoading
) => {
  try {
    if (typeof setLoading === "function") setLoading(true);
    const currentUser = await account.get();

    const prefsMobile = currentUser?.prefs?.mobile ?? null;
    const formattedPrefsMobile =
      typeof prefsMobile === "string"
        ? prefsMobile.startsWith("+234")
          ? prefsMobile
          : "0" + prefsMobile
        : null;

    setUserProfile({
      email: currentUser.email,
      mobile: formattedPrefsMobile,
      address: currentUser?.prefs?.address || "",
      state: currentUser?.prefs?.state || "",
      lga: currentUser?.prefs?.lga || "",
      city: currentUser?.prefs?.city || "",
    });

    const userDocs = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      [Query.equal("email", currentUser.email)]
    );

    if (userDocs?.documents?.length > 0) {
      const userDoc = userDocs.documents[0];

      // normalize gender and dob to safe values
      const genderNormalized = normalizeGender(userDoc.gender) || "";
      const dobNormalized = normalizeDob(userDoc.dob || "") || null;

      // NIN profile
      setNinProfile({
        nin: userDoc.nin || null,
        first_name: userDoc.first_name || null,
        middle_name: userDoc.middle_name || null,
        surname: userDoc.surname || null,
        gender: genderNormalized,
        dob: dobNormalized,
        phone: userDoc.phone || null,
        userId: userDoc.$id,
      });

      // BVN profile
      setBvnProfile({
        bvn: userDoc.bvn || null,
        first_name: userDoc.first_name || null,
        middle_name: userDoc.middle_name || null,
        surname: userDoc.surname || null,
        gender: genderNormalized,
        dob: dobNormalized,
        phone: userDoc.phone || null,
        userId: userDoc.$id,
      });

      const prefsAvatar = currentUser?.prefs?.avatar;
      if (prefsAvatar) {
        setAvatar({ uri: prefsAvatar });
      } else {
        setAvatar(getAvatarByGender(genderNormalized));
      }

      const profile = {
        ...currentUser,
        ...userDoc,
        usersDocId: userDoc.$id,
        appwriteId: currentUser.$id,
        userPaymentPin: userDoc.userPaymentPin || "",
        userTier: Number(userDoc.userTier ?? 0),
        mobile:
          userDoc.mobile ??
          userDoc.phone ??
          formattedPrefsMobile ??
          currentUser?.phone ??
          null,
        phone: userDoc.phone ?? userDoc.mobile ?? currentUser?.phone ?? null,
      };

      //  update the userProfile context
      if (typeof setUserProfile === "function") {
        const uiMobile =
          profile.mobile ??
          profile.phone ??
          (typeof currentUser?.prefs?.mobile === "string"
            ? currentUser.prefs.mobile
            : currentUser?.phone) ??
          null;

        setUserProfile({
          email: profile.email ?? null,
          // normalize: always start with "0" if missing
          mobile:
            typeof uiMobile === "string"
              ? uiMobile.startsWith("0")
                ? uiMobile
                : `0${uiMobile}`
              : uiMobile,
          address: profile.address ?? "",
          state: profile.state ?? "",
          lga: profile.lga ?? "",
          city: profile.city ?? "",
        });
      }

      setUser(profile);

      return profile;
    } else {
      // No users collection doc found for this account: keep account data but clear identity profiles
      const minimal = {
        ...currentUser,
        userTier: 0,
        mobile: formattedPrefsMobile ?? currentUser?.phone ?? null,
        phone: currentUser?.phone ?? null,
        usersDocId: null,
        appwriteId: currentUser.$id,
      };
      //  update fallback userProfile so UI can still display mobile/email
      if (typeof setUserProfile === "function") {
        const uiMobile =
          typeof currentUser?.prefs?.mobile === "string"
            ? currentUser.prefs.mobile
            : currentUser?.phone ?? null;

        setUserProfile({
          email: minimal.email ?? null,
          mobile:
            typeof uiMobile === "string"
              ? uiMobile.startsWith("0")
                ? uiMobile
                : `0${uiMobile}`
              : uiMobile,
          address: currentUser?.prefs?.address ?? "",
          state: currentUser?.prefs?.state ?? "",
          lga: currentUser?.prefs?.lga ?? "",
          city: currentUser?.prefs?.city ?? "",
        });
      }

      setUser(minimal);

      setNinProfile({
        nin: null,
        first_name: null,
        middle_name: null,
        surname: null,
        gender: null,
        dob: null,
        phone: null,
        userId: null,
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

      console.warn("No userDoc found for:", currentUser.email);

      return minimal;
    }
  } catch (err) {
    if (!err.message?.includes("missing scope (account)")) {
      /*   console.error("getCurrentUser error:", err.message); */
    }

    // On error make sure we fully clear state to avoid leaking previous profiles
    try {
      if (typeof setUser === "function") setUser(null);

      if (typeof setNinProfile === "function") {
        setNinProfile({
          nin: null,
          first_name: null,
          middle_name: null,
          surname: null,
          gender: null,
          dob: null,
          phone: null,
          userId: null,
        });
      }
      if (typeof setBvnProfile === "function") {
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
      }
      if (typeof setUserProfile === "function") {
        setUserProfile({ email: null, mobile: null, address: null });
      }
    } catch (e) {
      console.warn(
        "getCurrentUser: error while clearing state:",
        e?.message || e
      );
    }

    return null;
  } finally {
    if (typeof setLoading === "function") setLoading(false);
  }
};

/**
 * updateUserProfile - update account prefs and local state
 */
export const updateUserProfile = async (user, newData, setUserProfile) => {
  try {
    await account.updatePrefs({
      ...user?.prefs,
      ...newData,
    });

    setUserProfile((prev) => ({
      ...prev,
      ...newData,
    }));
  } catch (err) {
    console.error("Failed to update user profile:", err.message);
  }
};

/**
 * setUserAvatar - persist avatar to account prefs and users collection (if available)
 */
export const setUserAvatar = async (user, avatarUri) => {
  try {
    // 1) update account prefs (requires auth)
    const newPrefs = { ...(user?.prefs || {}), avatar: avatarUri };
    try {
      await account.updatePrefs(newPrefs);
    } catch (e) {
      console.warn("setUserAvatar: account.updatePrefs failed", e?.message);
    }

    // 2) update users collection doc (if we have a doc id)
    const usersDocId = user?.usersDocId || user?.$id || user?.usersDocId;
    if (usersDocId) {
      await databases.updateDocument(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        usersDocId,
        { avatar: avatarUri }
      );
    } else {
      console.warn(
        "setUserAvatar: no usersDocId available to update users collection"
      );
    }

    return { ok: true };
  } catch (err) {
    console.error("setUserAvatar error:", err?.message || err);
    return { ok: false, error: err };
  }
};

/**
 * resolveUsersDocId(candidate)
 * - Try to resolve candidate (users doc id, appwrite/account id, userId, email, phone)
 * - Returns usersDocId (string) or null.
 */
export const resolveUsersDocId = async (candidate) => {
  if (!candidate) return null;
  const cand = String(candidate).trim();
  if (!cand) return null;

  // 1) fast path: try getDocument assuming cand is users doc id
  try {
    const doc = await databases.getDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      cand
    );
    if (doc && doc.$id) return doc.$id;
  } catch (_) {
    // ignore and continue
  }

  // 2) try common fields (stop at first match)
  const fields = ["$id", "appwriteId", "userId", "email", "phone"];
  for (const field of fields) {
    try {
      const res = await databases.listDocuments(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        [Query.equal(field, cand)]
      );
      if (res && res.total > 0) return res.documents[0].$id;
    } catch (_) {
      // ignore and continue
    }
  }

  return null;
};

/**
 * recomputeAndPersistUserTier(usersDocIdOrAppwriteId, getCurrentUserFn?)
 * - Resolves a users doc robustly, computes userTier using computeTierFromDoc,
 *   persists only the `userTier` field when it changed, and optionally calls
 *   getCurrentUserFn() to refresh local state.
 *
 * Returns: { ok: true, newTier, updated: boolean } or throws on fatal error.
 */
export const recomputeAndPersistUserTier = async (
  usersDocIdOrAppwriteId,
  getCurrentUserFn
) => {
  if (!usersDocIdOrAppwriteId)
    throw new Error("usersDocId required to update user tier");

  const candidate = String(usersDocIdOrAppwriteId).trim();
  let userDoc = null;

  try {
    // Fast try: assume candidate is users collection doc id
    try {
      userDoc = await databases.getDocument(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        candidate
      );
    } catch (e) {
      userDoc = null;
    }

    // Fallbacks: query by $id, appwriteId, userId
    if (!userDoc) {
      try {
        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("$id", candidate)]
        );
        if (res && res.total > 0) userDoc = res.documents[0];
      } catch (_) {}
    }

    if (!userDoc) {
      try {
        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("appwriteId", candidate)]
        );
        if (res && res.total > 0) userDoc = res.documents[0];
      } catch (_) {}
    }

    if (!userDoc) {
      try {
        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("userId", candidate)]
        );
        if (res && res.total > 0) userDoc = res.documents[0];
      } catch (_) {}
    }

    if (!userDoc) {
      const msg = `User document not found for: ${candidate}`;
      console.warn("recomputeAndPersistUserTier:", msg);
      throw new Error(msg);
    }

    // Compute and persist only if changed
    const newTier = computeTierFromDoc(userDoc);
    const currentTier = Number(userDoc.userTier ?? 0);

    if (Number(currentTier) === Number(newTier)) {
      if (typeof getCurrentUserFn === "function") await getCurrentUserFn();
      return { ok: true, newTier, updated: false };
    }

    // Persist only userTier (do NOT overwrite whole document)
    await databases.updateDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      userDoc.$id,
      { userTier: Number(newTier) }
    );

    if (typeof getCurrentUserFn === "function") await getCurrentUserFn();

    return { ok: true, newTier, updated: true };
  } catch (err) {
    console.error("recomputeAndPersistUserTier error:", err);
    throw err;
  }
};

/**
 * updateUserNickname
 * - updates `userNickname` in your users collection document
 * - also attempts to write nickname to account prefs as a convenience (optional)
 * - updates local state via setUser (caller responsibility)
 */
export const updateUserNickname = async (user, newNickname) => {
  if (!user) throw new Error("No authenticated user available");
  const usersDocId = user.usersDocId || user.$id || null;
  if (!usersDocId) {
    throw new Error("No usersDocId available to update nickname");
  }

  try {
    // 1) update users collection doc
    await databases.updateDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      usersDocId,
      { userNickname: newNickname }
    );
  } catch (err) {
    console.error("updateUserNickname: failed updating users collection", err);
    throw err;
  }

  // 2) best-effort: update account prefs (optional)
  try {
    const prefs = user?.prefs || {};
    await account.updatePrefs({
      ...prefs,
      userNickname: newNickname,
    });
  } catch (e) {
    // non-fatal - we only tried to mirror it in prefs
    console.warn(
      "updateUserNickname: account.updatePrefs failed (non-fatal)",
      e?.message || e
    );
  }

  return { ok: true };
};

export const fetchUserReferralCode = async () => {
  try {
    const currentUser = await account.get();
    const userDoc = await databases.getDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      currentUser.$id
    );

    return userDoc.userUniqueRefCode || null;
  } catch (err) {
    console.error("Error fetching referral code:", err);
    return null;
  }
};
