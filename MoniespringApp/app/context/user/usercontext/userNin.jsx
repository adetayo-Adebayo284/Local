import { databases, Query } from "../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  VERIFY_NIN_PROFILE,
  APPWRITE_USERS_COLLECTION_ID,
} from "@env";
import { normalizeGender, normalizeDob } from "../hooks/userHelpers";

const pick = (obj, ...keys) => {
  for (const k of keys) {
    if (obj?.[k] !== undefined && obj?.[k] !== null) return obj[k];
  }
  return undefined;
};

const toDigits = (val) => (val || "").toString().replace(/\D/g, "").trim();

// check if the NIN already exists in your users collection
export const isNinTaken = async (ninDigits) => {
  try {
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      [Query.equal("nin", ninDigits)]
    );
    return {
      taken: !!(res && res.total > 0),
      doc: res && res.documents && res.documents[0] ? res.documents[0] : null,
    };
  } catch (err) {
    console.error("isNinTaken error:", err);
    // in doubt, return taken=false but log error — you may want to surface this explicitly
    return { taken: false, doc: null, error: err };
  }
};

/**
 * verifyNIN - enhanced
 * - options:
 *    { userId, phone, setNinProfile, mode }
 *    mode: 'registration' | 'recovery' (default: tries to infer; registration when no userId)
 *
 * Returns:
 *  { success: true, profile } or { success: false, message }
 */
export const verifyNIN = async (nin, options = {}) => {
  const {
    userId = null,
    phone = null,
    setNinProfile = null,
    mode = userId ? "recovery" : "registration",
  } = options;

  const ninDigits = toDigits(nin);
  if (ninDigits.length !== 11) {
    return { success: false, message: "NIN must be 11 digits" };
  }

  try {
    // 1) If registration mode -> ensure the NIN is not already present in users collection
    if (mode === "registration") {
      const { taken, doc } = await isNinTaken(ninDigits);
      if (taken) {
        // Return the standard message you wanted
        return {
          success: false,
          message: "This NIN number is already attached to an existing user.",
        };
      }
      // If not taken, proceed to optional VERIFY_NIN_PROFILE lookup (to enrich)
      // fall through to profile lookup below
    }

    // 2) If recovery mode -> ensure the nin belongs to this specific user
    if (mode === "recovery" && userId) {
      // Try to fetch the user's document from users collection using either usersDocId or appwriteId
      let userDoc = null;
      try {
        // First try by document id (common when you pass usersDocId)
        const byId = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("$id", userId)]
        );
        if (byId && byId.total > 0) userDoc = byId.documents[0];
      } catch (e) {
        // ignore - fallback to searching by appwriteId or phone below
      }

      if (!userDoc) {
        // try appwrite id field stored in user doc (often called appwriteId or userId)
        const byAppwriteId = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("appwriteId", String(userId))]
        );
        if (byAppwriteId && byAppwriteId.total > 0)
          userDoc = byAppwriteId.documents[0];
      }

      if (!userDoc && phone) {
        const byPhone = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("phone", phone)]
        );
        if (byPhone && byPhone.total > 0) userDoc = byPhone.documents[0];
      }

      if (!userDoc) {
        return {
          success: false,
          message: "Account not found for verification.",
        };
      }

      // Compare stored nin strictly
      const storedNin = (userDoc.nin || "")
        .toString()
        .replace(/\D/g, "")
        .trim();
      if (storedNin !== ninDigits) {
        return {
          success: false,
          message: "Invalid NIN provided",
        };
      }

      // Success — build a normalized profile from userDoc and optionally setNinProfile
      const profile = {
        nin: storedNin,
        first_name:
          pick(userDoc, "first_name", "firstname", "firstName") || null,
        middle_name:
          pick(userDoc, "middle_name", "middlename", "middleName") || null,
        surname: pick(userDoc, "surname", "last_name", "lastname") || null,
        gender: normalizeGender(pick(userDoc, "gender", "Gender")) || null,
        dob: normalizeDob(pick(userDoc, "dob", "DOB", "date_of_birth")) || null,
        phone: pick(userDoc, "phone", "mobile", "contact") || null,
        userId: userDoc.$id,
        raw: userDoc,
      };

      if (typeof setNinProfile === "function") {
        try {
          setNinProfile({
            nin: profile.nin,
            first_name: profile.first_name,
            middle_name: profile.middle_name,
            surname: profile.surname,
            gender: profile.gender,
            dob: profile.dob,
          });
        } catch (e) {
          console.warn("verifyNIN (recovery) setNinProfile threw:", e);
        }
      }

      return { success: true, profile };
    }

    // 3) Fall back to VERIFY_NIN_PROFILE lookup (authoritative validation / enrichment)
    // Query the verification profiles collection
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      VERIFY_NIN_PROFILE,
      [Query.equal("nin", ninDigits)]
    );

    if (!res || res.total === 0) {
      return { success: false, message: "Invalid NIN provided." };
    }

    const raw = res.documents[0];

    const profile = {
      nin: pick(raw, "nin", "NIN") || ninDigits,
      first_name: pick(raw, "first_name", "firstname", "firstName") || null,
      middle_name: pick(raw, "middle_name", "middlename", "middleName") || null,
      surname:
        pick(raw, "surname", "suranme", "sur_name", "last_name", "lastname") ||
        null,
      gender: normalizeGender(pick(raw, "gender", "Gender")) || null,
      dob: normalizeDob(pick(raw, "dob", "DOB", "date_of_birth")) || null,
      phone: pick(raw, "phone", "mobile", "contact") || null,
      userId: raw?.userId || null,
      raw,
    };

    if (typeof setNinProfile === "function") {
      try {
        setNinProfile({
          nin: profile.nin || null,
          first_name: profile.first_name || null,
          middle_name: profile.middle_name || null,
          surname: profile.surname || null,
          gender: profile.gender || null,
          dob: profile.dob || null,
        });
      } catch (setErr) {
        console.warn("verifyNIN: setNinProfile threw:", setErr);
      }
    }

    // If registration mode we already checked users collection earlier, so success
    return { success: true, profile };
  } catch (err) {
    console.error("verifyNIN error:", err);
    return { success: false, message: err?.message || "Error verifying NIN" };
  }
};
