import { account, databases } from "../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_USERS_COLLECTION_ID,
  APPWRITE_WALLETS_COLLECTION_ID,
} from "@env";
import { Permission, Role } from "appwrite";
import {
  normalizeDob,
  normalizeGender,
  getAvatarByGender,
  generateReferralCode,
  generateUniqueReferralCode,
  makeSafeName,
} from "../hooks/userHelpers";
import { appendReferralHistory } from "../../../screens/home/homeservice/referEarn/services/userReferralHistoryService";
import { computeTierFromDoc } from "../hooks/userHelpers";
import { recomputeAndPersistUserTier } from "./userProfile";
import { resolveUsersDocId } from "./userProfile";

import {
  getCurrentSessionId,
  fetchDeviceInfo,
} from "../../../auth/sessions/lib/deviceService";

import {
  enforceSingleDevice,
  upsertUserSession as serverUpsertUserSession,
} from "../../../auth/sessions/lib/sessionFunction";

import {
  linkInviteeToEventOnSignup,
  createReferralEvent,
  updateReferralEvent,
} from "../../../screens/home/homeservice/referEarn/services/userReferralEventService";

import { referralSummaryForUser, incrementInviteeCount } from "../../../screens/home/homeservice/referEarn/services/referralSummaryService";



export const completeSignup = async (
  passcode,
  signupData,
  ninProfile,
  bvnProfile,
  userProfile,
  setAvatar,
  setUser,
  getCurrentUserFn,
  setUserPin
) => {
  try {
    const { phone = "", email = "" } = signupData || {};

    // Normalize phone
    const plainPhone = String(phone || "").replace(/\s/g, "");
    const appwritePhone = plainPhone.startsWith("0")
      ? `234${plainPhone.slice(1)}`
      : plainPhone;

    const generatedPassword = `${plainPhone}-${passcode}`;

    // Defensive sanitization of incoming identity profiles.
    // Only accept NIN/BVN if they are real 11-digit numeric values.
    const safeNin = (ninProfile?.nin || "")
      .toString()
      .replace(/\D/g, "")
      .trim();
    const safeBvn = (bvnProfile?.bvn || "")
      .toString()
      .replace(/\D/g, "")
      .trim();

    const validNinProfile =
      safeNin.length === 11
        ? {
            ...ninProfile,
            nin: safeNin,
          }
        : null;

    const validBvnProfile =
      safeBvn.length === 11
        ? {
            ...bvnProfile,
            bvn: safeBvn,
          }
        : null;

    // prefer NIN when valid, otherwise BVN; keep fallback to empty object
    const primaryProfile = validNinProfile || validBvnProfile || {};
    const secondaryProfile =
      primaryProfile === validNinProfile
        ? validBvnProfile || {}
        : validNinProfile || {};

    // expose explicit first/middle/surname from primary (safe strings)
    const first = String(primaryProfile?.first_name || "").trim();
    const middle = String(primaryProfile?.middle_name || "").trim();
    const surname = String(primaryProfile?.surname || "").trim();
    const safeName = makeSafeName(first, middle, surname, email);

    // DEBUG: log inputs that matter (useful to catch stale context)
    console.log("[completeSignup] inputs =>", {
      signupData,
      ninProfile,
      bvnProfile,
      safeNin,
      safeBvn,
      primaryUsing: validNinProfile ? "NIN" : validBvnProfile ? "BVN" : "NONE",
    });

    // Create account (uses safeName)
    let newUser;
    try {
      newUser = await account.create(
        "unique()",
        email,
        generatedPassword,
        safeName
      );
      console.log("[completeSignup] account.create success:", {
        id: newUser?.$id,
      });
    } catch (createErr) {
      console.error("[completeSignup] account.create failed:", createErr);
      throw createErr;
    }

    // Login (create session for this client)
    await account.createEmailPasswordSession(email, generatedPassword);
    console.log("[completeSignup] after account.createEmailPasswordSession");
    // Normalize gender/dob from primary profile and set avatar
    const genderNormalized = normalizeGender(primaryProfile?.gender);
    setAvatar(getAvatarByGender(genderNormalized));
    const normalizedDob = normalizeDob(primaryProfile?.dob || "");

    // Build userData (include BOTH nin and bvn fields when present)
    const userData = {
      phone: appwritePhone,
      email,
      nin: safeNin.length === 11 ? safeNin : "",
      bvn: safeBvn.length === 11 ? safeBvn : "",
      first_name: first || "",
      middle_name: middle || "",
      surname: surname || "",
      address: userProfile?.address || "",
      state: userProfile?.state || "",
      lga: userProfile?.lga || "",
      city: userProfile?.city || "",
      passcodeHash: null,
      appwriteId: newUser.$id,
      sourceOfIncome: userProfile?.sourceOfIncome || "",
      occupation: userProfile?.occupation || "",
      annualIncome: userProfile?.annualIncome
        ? String(userProfile.annualIncome).slice(0, 90)
        : null,
      loginBiometric: false,
      transactionBiometric: false,
      politicalExposed: userProfile?.politicalExposed || false,
      politicalPeriod: userProfile?.politicalPeriod || "",
      politicalTitle: userProfile?.politicalTitle || "",
      referredBy: signupData?.referredBy || null,
    };

    // set initial userTier based on nin/bvn provided at signup
    // (computeTierFromDoc expects an object with .nin/.bvn fields)
    try {
      userData.userTier = computeTierFromDoc(userData);
    } catch (e) {
      userData.userTier = 0;
      console.warn(
        "[completeSignup] computeTierFromDoc failed, defaulting userTier to 0",
        e
      );
    }

    if (genderNormalized) userData.gender = genderNormalized;
    if (normalizedDob) userData.dob = normalizedDob;

    // === generate referral code AFTER userData exists and BEFORE createDocument ===
    try {
      const referralCode = await generateUniqueReferralCode(
        databases,
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        8, // length
        6 // attempts
      );
      userData.userUniqueRefCode = referralCode;
    } catch (e) {
      console.warn(
        "[completeSignup] failed to generate unique referral code, using fallback:",
        e
      );
      userData.userUniqueRefCode = generateReferralCode(8);
    }
    // DEBUG: payload about to be written
    console.log("[completeSignup] creating users doc payload:", {
      nin: userData.nin || null,
      bvn: userData.bvn || null,
      first_name: userData.first_name,
      middle_name: userData.middle_name,
      surname: userData.surname,
      userTier: userData.userTier,
      appwriteId: userData.appwriteId,
      userUniqueRefCode: userData.userUniqueRefCode,
    });
    // Create user document
    const createdUserDoc = await databases.createDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      "unique()",
      userData,
      [
        Permission.read(Role.any()),
        Permission.update(Role.user(newUser.$id)),
        Permission.delete(Role.user(newUser.$id)),
        Permission.write(Role.user(newUser.$id)),
      ]
    );
    console.log("[completeSignup] createdUserDoc id:", createdUserDoc.$id);

    // --- REFERRAL LINKAGE (client-side) -------------------------

    try {
      const referralCode = signupData?.referralCode || null;
      const referrerId = signupData?.referredBy || null; // should be referrer's user doc id if provided
      // appwritePhone is already computed above (canonical phone string)
      if (referralCode) {
        // 1) Try to link to existing event (find by code+phone & set inviteeUserId + stepsCompleted=1)
        let eventDoc = await linkInviteeToEventOnSignup({
          referrerCode: referralCode,
          inviteePhone: appwritePhone,
          inviteeUserId: createdUserDoc.$id,
        });

        // 2) If no existing event found but we have referrerId, create a fallback event and link immediately
        if (!eventDoc && referrerId) {
          const created = await createReferralEvent({
            referrerUserId: referrerId,
            referrerCode: referralCode,
            inviteePhone: appwritePhone,
          });
          // mark invitee attached + first step completed
          await updateReferralEvent(created.$id, {
            inviteeUserId: createdUserDoc.$id,
            stepsCompleted: 1,
          });
          eventDoc = {
            ...created,
            inviteeUserId: createdUserDoc.$id,
            stepsCompleted: 1,
          };
        }

        // 3) If we now have an event, append a registration history record
        if (eventDoc) {
          await appendReferralHistory({
            referralId: eventDoc.$id,
            referrerUserId: eventDoc.referrerUserId || referrerId || null,
            inviteeUserId: createdUserDoc.$id,
            inviteePhone: appwritePhone,
            eventType: "registration",
            statusSnapshot: "success",
          });
        }
      }
    } catch (refErr) {
      console.warn(
        "[completeSignup] referral linkage failed (non-fatal):",
        refErr
      );
    }
    // --- Enforce single-device + persist sessionId (best-effort, mirrored from login) ---
    try {
      let currentSessionId = null;
      let sessionObj = null;

      try {
        // prefer authoritative session object from Appwrite client
        sessionObj = await account.getSession("current").catch(() => null);
        currentSessionId =
          sessionObj?.$id || (await getCurrentSessionId().catch(() => null));

        // call server to enforce single-device (delete/mark others), preserving this session
        if (currentSessionId) {
          try {
            const enforceResult = await enforceSingleDevice(
              newUser.$id,
              currentSessionId
            );
            console.log(
              "[completeSignup] enforceSingleDevice result:",
              enforceResult
            );
          } catch (e) {
            console.warn(
              "[completeSignup] enforceSingleDevice (server) failed:",
              e?.message || e
            );
          }
        }
      } catch (e) {
        console.warn(
          "[completeSignup] session retrieval/enforce step failed:",
          e?.message || e
        );
      }

      // fallback: try another getter if still missing
      if (!currentSessionId) {
        try {
          currentSessionId = await getCurrentSessionId();
        } catch (e) {
          console.warn(
            "[completeSignup] getCurrentSessionId fallback failed:",
            e?.message || e
          );
        }
      }

      if (currentSessionId) {
        try {
          // persist session id on the users doc
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            createdUserDoc.$id,
            { sessionId: currentSessionId }
          );
          console.log(
            "[completeSignup] persisted sessionId to users doc:",
            currentSessionId
          );

          // gather device metadata and upsert via server helper
          try {
            const deviceInfo = (await fetchDeviceInfo()) || {};
            const sessionMeta = {
              ip: sessionObj?.ip || null,
              countryName:
                sessionObj?.countryName || sessionObj?.country || null,
            };

            await serverUpsertUserSession({
              userDocId: createdUserDoc.$id,
              appwriteId: newUser.$id,
              sessionId: currentSessionId,
              deviceInfo,
              sessionMeta,
            });

            console.log(
              "[completeSignup] serverUpsertUserSession done for",
              currentSessionId
            );
          } catch (e) {
            console.warn(
              "[completeSignup] serverUpsertUserSession failed (non-fatal):",
              e?.message || e
            );
          }

          // optional verification read
          try {
            const fresh = await databases.getDocument(
              APPWRITE_DATABASE_ID,
              APPWRITE_USERS_COLLECTION_ID,
              createdUserDoc.$id
            );
            console.log(
              "[completeSignup] verification read sessionId:",
              fresh.sessionId
            );
          } catch (fetchErr) {
            console.warn(
              "[completeSignup] verification getDocument FAILED:",
              fetchErr?.message || fetchErr
            );
          }
        } catch (updateErr) {
          console.warn(
            "[completeSignup] failed to persist sessionId (non-fatal):",
            updateErr?.message || updateErr
          );
        }
      } else {
        console.warn(
          "[completeSignup] no sessionId determined to persist for new user"
        );
      }
    } catch (err) {
      console.warn(
        "[completeSignup] session persistence block failed (non-fatal):",
        err?.message || err
      );
    }

    // Optional: ensure server-side recompute & refresh local context
    try {
      const resolved = await resolveUsersDocId(createdUserDoc.$id);
      if (resolved) {
        await recomputeAndPersistUserTier(resolved, getCurrentUserFn);
      } else {
        console.warn(
          "[completeSignup] could not resolve createdUserDoc id for recompute"
        );
      }
    } catch (e) {
      console.warn("[completeSignup] recomputeAndPersistUserTier failed:", e);
    }

    // after createdUserDoc is created
try {
  // ensure a referral summary exists for the newly created user
  await referralSummaryForUser(createdUserDoc.$id);
  console.log("[completeSignup] ensured referral summary exists for", createdUserDoc.$id);
} catch (err) {
  console.warn("[completeSignup] ensureReferralSummaryForUser failed (non-fatal):", err);
}


    // Create wallet

    await databases.createDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_WALLETS_COLLECTION_ID,
      "unique()",
      {
        userId: createdUserDoc.$id,
        mainBalance: 0,
        referralBalance: 0,
        springCash: 0.0,
      },
      [
        Permission.read(Role.user(newUser.$id)),
        Permission.update(Role.user(newUser.$id)),
        Permission.delete(Role.user(newUser.$id)),
        Permission.write(Role.user(newUser.$id)),
      ]
    );

    // Update prefs

    await account.updatePrefs({
      mobile: plainPhone,
      email,
      state: userProfile?.state || "",
      lga: userProfile?.lga || "",
      city: userProfile?.city || "",
      address: userProfile?.address || "",
      sourceOfIncome: userProfile?.sourceOfIncome || "",
      occupation: userProfile?.occupation || "",
      annualIncome: userProfile?.annualIncome || "",
      politicalExposed: userProfile?.politicalExposed || false,
      politicalPeriod: userProfile?.politicalPeriod || "",
      politicalTitle: userProfile?.politicalTitle || "",
      userUniqueRefCode: userData.userUniqueRefCode || null,
    });

    // Set passcode
    const pinSet = await setUserPin(passcode, "passcode", createdUserDoc.$id);
    if (!pinSet) throw new Error("Failed to set passcode");
  } catch (err) {
    console.error("completeSignup error:", err?.message || err, err);
    throw err;
  }
};
