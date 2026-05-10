// userBvn.js
import { databases, Query } from "../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  VERIFY_BVN_PROFILE,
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

// check if the BVN already exists in your users collection
export const isBvnTaken = async (bvnDigits) => {
  try {
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      [Query.equal("bvn", bvnDigits)]
    );
    return {
      taken: !!(res && res.total > 0),
      doc: res && res.documents && res.documents[0] ? res.documents[0] : null,
    };
  } catch (err) {
    console.error("isBvnTaken error:", err);
    return { taken: false, doc: null, error: err };
  }
};

/**
 * verifyBVN - enhanced
 * options: { userId, phone, setBvnProfile, mode }
 * mode: 'registration' | 'recovery' (default: tries to infer; registration when no userId)
 *
 * Returns { success: true, profile } or { success: false, message }
 */
export const verifyBVN = async (bvn, options = {}) => {
  const {
    userId = null,
    phone = null,
    setBvnProfile = null,
    mode = userId ? "recovery" : "registration",
  } = options;

  const bvnDigits = toDigits(bvn);
  // Nigerian BVN is 11 digits
  if (bvnDigits.length !== 11) {
    return { success: false, message: "BVN must be 11 digits" };
  }

  try {
    // registration: ensure BVN not already present
    if (mode === "registration") {
      const { taken, doc } = await isBvnTaken(bvnDigits);
      if (taken) {
        return {
          success: false,
          message: "This BVN number is already attached to an existing user.",
        };
      }
    }

    // recovery: ensure BVN belongs to this user
    if (mode === "recovery" && userId) {
      let userDoc = null;
      try {
        const byId = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_USERS_COLLECTION_ID,
          [Query.equal("$id", userId)]
        );
        if (byId && byId.total > 0) userDoc = byId.documents[0];
      } catch (e) {}

      if (!userDoc) {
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

      const storedBvn = (userDoc.bvn || "")
        .toString()
        .replace(/\D/g, "")
        .trim();
      if (storedBvn !== bvnDigits) {
        return { success: false, message: "Invalid BVN provided" };
      }

      const profile = {
        bvn: storedBvn,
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

      if (typeof setBvnProfile === "function") {
        try {
          setBvnProfile({
            bvn: profile.bvn,
            first_name: profile.first_name,
            middle_name: profile.middle_name,
            surname: profile.surname,
            gender: profile.gender,
            dob: profile.dob,
          });
        } catch (e) {
          console.warn("verifyBVN (recovery) setBvnProfile threw:", e);
        }
      }

      return { success: true, profile };
    }

    // fallback to authoritative VERIFY_BVN_PROFILE collection for enrichment
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      VERIFY_BVN_PROFILE,
      [Query.equal("bvn", bvnDigits)]
    );

    if (!res || res.total === 0) {
      return { success: false, message: "Invalid BVN provided." };
    }

    const raw = res.documents[0];
    const profile = {
      bvn: pick(raw, "bvn", "BVN") || bvnDigits,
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

    if (typeof setBvnProfile === "function") {
      try {
        setBvnProfile({
          bvn: profile.bvn || null,
          first_name: profile.first_name || null,
          middle_name: profile.middle_name || null,
          surname: profile.surname || null,
          gender: profile.gender || null,
          dob: profile.dob || null,
        });
      } catch (setErr) {
        console.warn("verifyBVN: setBvnProfile threw:", setErr);
      }
    }

    return { success: true, profile };
  } catch (err) {
    console.error("verifyBVN error:", err);
    return { success: false, message: err?.message || "Error verifying BVN" };
  }
};
