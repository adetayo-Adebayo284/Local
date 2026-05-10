import { Query } from "appwrite";

// userHelpers.js (or same file)
export const normalizeGender = (g) => {
  if (g === null || g === undefined) return null;
  const s = String(g).trim().toLowerCase();

  if (["male", "m", "man", "masculine"].includes(s)) return "male";
  if (["female", "f", "woman", "feminine"].includes(s)) return "female";
  // explicit known variants
  if (s === "non-binary" || s === "nonbinary") return null;

  return null; // unknown -> don't set
};

// "1990_JAN_12" | "1990-January-12" | "1990 01 12" -> "1990-01-12"
export const normalizeDob = (dobStr) => {
  if (!dobStr) return "";

  const s = String(dobStr).trim();

  // if already in ISO-like YYYY-MM-DD, accept it (basic sanity check)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // Normalise separators into a single splitter
  const parts = s
    .split(/[_\-/\s.]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length !== 3) return "";

  let [a, b, c] = parts;

  // month map (accept short and long forms)
  const monthMap = {
    JAN: "01",
    JANUARY: "01",
    FEB: "02",
    FEBRUARY: "02",
    MAR: "03",
    MARCH: "03",
    APR: "04",
    APRIL: "04",
    MAY: "05",
    JUN: "06",
    JUNE: "06",
    JUL: "07",
    JULY: "07",
    AUG: "08",
    AUGUST: "08",
    SEP: "09",
    SEPT: "09",
    SEPTEMBER: "09",
    OCT: "10",
    OCTOBER: "10",
    NOV: "11",
    NOVEMBER: "11",
    DEC: "12",
    DECEMBER: "12",
  };

  let year = null,
    month = null,
    day = null;

  // detect which part is year (4-digit)
  if (/^\d{4}$/.test(a)) {
    year = a;
    month = b;
    day = c;
  } else if (/^\d{4}$/.test(b)) {
    year = b;
    month = a;
    day = c;
  } else if (/^\d{4}$/.test(c)) {
    year = c;
    month = a;
    day = b;
  } else {
    return "";
  }

  // normalize month (could be numeric or alphabetic)
  if (/^\d{1,2}$/.test(month)) {
    const mm = Number(month);
    if (mm < 1 || mm > 12) return "";
    month = String(mm).padStart(2, "0");
  } else {
    const key = month.toUpperCase();
    month = monthMap[key] || monthMap[key.slice(0, 3)];
    if (!month) return "";
  }

  // normalize day
  if (!/^\d{1,2}$/.test(day)) return "";
  const dd = Number(day);
  if (dd < 1 || dd > 31) return "";
  day = String(dd).padStart(2, "0");

  // final sanity: year should be 4 digits
  if (!/^\d{4}$/.test(year)) return "";

  return `${year}-${month}-${day}`;
};

export const getAvatarByGender = (gender) => {
  const g = normalizeGender(gender); // uses helper above
  if (g === "male") {
    return require("../../../../assets/images/avatard/male.png");
  }
  if (g === "female") {
    return require("../../../../assets/images/avatard/female.png");
  }
  return require("../../../../assets/images/avatard/default.png");
};

export const computeTierFromDoc = (doc = {}) => {
  const getVal = (v) =>
    v !== undefined && v !== null && String(v).trim().length > 0;

  const hasNin = getVal(doc.nin);
  const hasBvn = getVal(doc.bvn);

  if (hasNin && hasBvn) return 2; // both -> Tier 2
  if (hasNin || hasBvn) return 1; // either -> Tier 1
  return 0; // none -> Tier 0
};

// export const getTierImage = (tier) => {
//   const t = Number(tier ?? 0);

//   const mapping = {
//     0: require("../../../../assets/images/iconlist/kyc1.png"),
//     1: require("../../../../assets/images/iconlist/kyc1.png"),
//     2: require("../../../../assets/images/iconlist/kyc2.png"),
//     3: require("../../../../assets/images/iconlist/kyc3.png"),
//   };

//   // safe fallback to highest matched or default
//   if (mapping[t]) return mapping[t];
//   if (t > 3) return mapping[3];
//   return mapping[0];
// };

// userHelpers.js

export const getTierImage = (tier, variant = "default") => {
  const t = Number(tier ?? 0);

  // default mapping (exactly like your old mapping)
  const defaultMap = {
    0: require("../../../../assets/images/iconlist/kyc1.png"),
    1: require("../../../../assets/images/iconlist/kyc1.png"),
    2: require("../../../../assets/images/iconlist/kyc2.png"),
    3: require("../../../../assets/images/iconlist/kyc3.png"),
  };

  // alternate mapping for other screens (create these files in assets)
  const altMap = {
    0: require("../../../../assets/images/iconlist/tierone.png"),
    1: require("../../../../assets/images/iconlist/tierone.png"),
    2: require("../../../../assets/images/iconlist/tiertwo.png"),
    3: require("../../../../assets/images/iconlist/tierthird.png"),
  };

  // choose map by variant; allow future variants by adding more maps
  const maps = {
    default: defaultMap,
    alt: altMap,
  };

  const mapping = maps[variant] || defaultMap;

  // return matching asset; fallback rules: exact tier -> highest-known -> default 0
  if (mapping[t]) return mapping[t];
  if (t > 3 && mapping[3]) return mapping[3];
  return mapping[0];
};

/**
 * generateReferralCode
 * - default length 8, alphanumeric
 */
export const generateReferralCode = (length = 8) => {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"; // omit ambiguous chars
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * generateUniqueReferralCode
 * - tries up to maxAttempts, checks users collection for collisions
 * - returns unique code or throws after attempts exhausted
 */
export const generateUniqueReferralCode = async (
  databases,
  APPWRITE_DATABASE_ID,
  APPWRITE_USERS_COLLECTION_ID,
  length = 8,
  maxAttempts = 6
) => {
  if (!databases) throw new Error("databases client required");
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = generateReferralCode(length).toUpperCase(); // Uppercase here
    try {
      const res = await databases.listDocuments(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        [Query.equal("userUniqueRefCode", candidate)]
      );
      const exists = !!(res && res.total > 0);
      if (!exists) return candidate;
    } catch (err) {
      // If a query fails, don't hard fail — try again a few times.
      console.warn("generateUniqueReferralCode: query failed, retrying:", err);
    }
  }
  throw new Error(
    `Could not generate unique referral code after ${maxAttempts} attempts`
  );
};
export const makeSafeName = (
  first = "",
  middle = "",
  surname = "",
  email = ""
) => {
  const full = `${first || ""} ${middle || ""} ${surname || ""}`
    .replace(/\s+/g, " ")
    .trim();
  if (full && full.length >= 1 && full.length <= 128) return full;
  if (email) {
    const prefix = String(email).split("@")[0];
    if (prefix && prefix.length >= 1 && prefix.length <= 128) return prefix;
  }
  return `user_${Math.random().toString(36).slice(2, 10)}`;
};
