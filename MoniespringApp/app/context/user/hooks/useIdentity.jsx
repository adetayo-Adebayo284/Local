import { useMemo } from "react";
import { useUser } from "../usercontext/UserContext";

/**
 * useIdentity
 * Returns a single, normalized identity object derived from ninProfile, bvnProfile, or userProfile (prefs).
 * Preference order: NIN -> BVN -> prefs
 */
export function useIdentity() {
  const {
    user,
    userProfile = {},
    ninProfile = {},
    bvnProfile = {},
    avatar,
  } = useUser();

  return useMemo(() => {
    // helpers
    const has = (obj, key) =>
      !!(
        obj &&
        obj[key] !== undefined &&
        obj[key] !== null &&
        String(obj[key]).trim() !== ""
      );
    const pick = (obj, key) =>
      obj && obj[key] !== undefined ? obj[key] : null;

    // Decide source profile
    const ninHasName = has(ninProfile, "first_name") || has(ninProfile, "nin");
    const bvnHasName = has(bvnProfile, "first_name") || has(bvnProfile, "bvn");

    let source = "prefs";
    let raw = userProfile || {};
    if (ninHasName) {
      source = "nin";
      raw = { ...(ninProfile || {}) };
    } else if (bvnHasName) {
      source = "bvn";
      raw = { ...(bvnProfile || {}) };
    } else {
      raw = { ...(userProfile || {}) };
    }

    // canonical fields (try raw, then fallback to other profiles)
    const first_name =
      pick(raw, "first_name") ||
      pick(ninProfile, "first_name") ||
      pick(bvnProfile, "first_name") ||
      null;
    const middle_name =
      pick(raw, "middle_name") ||
      pick(ninProfile, "middle_name") ||
      pick(bvnProfile, "middle_name") ||
      null;
    const surname =
      pick(raw, "surname") ||
      pick(ninProfile, "surname") ||
      pick(bvnProfile, "surname") ||
      null;

    // identity numbers
    const nin = pick(ninProfile, "nin") || null;
    const bvn = pick(bvnProfile, "bvn") || null;

    // phone & ids
    const phone =
      pick(raw, "phone") ||
      pick(ninProfile, "phone") ||
      pick(bvnProfile, "phone") ||
      pick(userProfile, "mobile") ||
      null;
    const userId =
      pick(raw, "userId") ||
      pick(ninProfile, "userId") ||
      pick(bvnProfile, "userId") ||
      (user && (user.usersDocId || user.$id)) ||
      null;

    // full name helpers
    const nameParts = [first_name, middle_name, surname].filter(Boolean);
    const fullName = nameParts.join(" ") || null;
    const displayName =
      fullName ||
      (pick(userProfile, "email")
        ? String(userProfile.email).split("@")[0]
        : null) ||
      phone ||
      null;
    const initials =
      (first_name ? first_name[0] : "") +
      (surname ? surname[0] : middle_name ? middle_name[0] : "");
    const normalizedInitials = initials ? initials.toUpperCase() : null;

    // dob & gender (raw values — your normalization was likely applied earlier)
    const dob =
      pick(raw, "dob") ||
      pick(ninProfile, "dob") ||
      pick(bvnProfile, "dob") ||
      null;
    const gender =
      pick(raw, "gender") ||
      pick(ninProfile, "gender") ||
      pick(bvnProfile, "gender") ||
      null;

    // verification flags
    const hasNin = !!nin;
    const hasBvn = !!bvn;
    const isVerified = hasNin || hasBvn || (!!first_name && !!surname);

    // avatar selection: context avatar (account prefs) preferred, then userProfile.avatar
    const avatarSource = avatar?.uri
      ? avatar
      : userProfile?.avatar
      ? { uri: userProfile.avatar }
      : null;

    // merged identity object (everything normalized and safe to read)
    const trueIdentity = {
      first_name,
      middle_name,
      surname,
      fullName,
      displayName,
      initials: normalizedInitials,
      dob,
      gender,
      phone,
      userId,
      nin,
      bvn,
      source, // "nin" | "bvn" | "prefs"
      raw,
    };

    return {
      trueIdentity,
      fullName,
      displayName,
      initials: normalizedInitials,
      dob,
      gender,
      phone,
      userId,
      nin,
      bvn,
      hasNin,
      hasBvn,
      isVerified,
      source,
      avatarSource,
      raw,
    };
  }, [user, userProfile, ninProfile, bvnProfile, avatar]);
}
