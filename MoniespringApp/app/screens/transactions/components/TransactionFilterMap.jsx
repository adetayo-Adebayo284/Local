export const TransactionCategories = [
  "All Categories",
  "Bank Deposit",
  "Transfer from",
  "Transfer to",
  "Airtime",
  "Betting",
  "Mobile Data",
  "Cash Deposit",
  "Add Money",
  "Electricity",
  "TV",
  "Springcash",
  "Reversal",
  "USSD Charge",
  "SMS Subscription",
];

export const TransactionStatuses = [
  "All Status",
  "Success",
  "Failed",
  "Reverse",
  "Pending",
  "Refunded",
];

export const TransactionCategoryMap = {
  "All Categories": "all",
  "Bank Deposit": "bank_deposit",
  "Transfer from": "transfer_from",
  "Transfer to": "transfer_to",
  Airtime: "airtime",
  Betting: "betting",
  "Mobile Data": "mobile_data",
  "Cash Deposit": "cash_deposit",
  "Add Money": "add_money",
  Electricity: "electricity",
  TV: "tv",
  Springcash: "springcash",
  Reversal: "reversal",
  "USSD Charge": "ussd_charge",
  "SMS Subscription": "sms_subscription",
};

/* FOR TRANSACTION  DETAILS */
export const RECEIPT_SERVICE_LABELS = {
  airtime: "Airtime",
  mobile_data: "Mobile Data",
  electricity: "Electricity",
  cable_tv: "Cable TV",
  springcash: "Springcash Reward",
};

// Service provider icons (for React Native local images)
export const SERVICE_PROVIDER_ICONS = {
  MTN: require("../../../../assets/images/iconlist/airtime_mtn.png"),
  AIR: require("../../../../assets/images/iconlist/airtime_airtel.png"),
  GLO: require("../../../../assets/images/iconlist/airtime_globacom.png"),
  ETI: require("../../../../assets/images/iconlist/airtime_9mobile.png"),
};

// Service provider display names
export const SERVICE_PROVIDER_NAMES = {
  MTN: "MTN",
  AIR: "Airtel",
  GLO: "Glo",
  ETI: "9mobile",
};

export const PROVIDER_KEY_MAP = {
  mtn: "MTN",
  glo: "GLO",
  airtel: "AIR",
  "9mobile": "ETI",
};

export function normalizeProviderKey(rawProvider) {
  if (!rawProvider) return "default";
  return PROVIDER_KEY_MAP[rawProvider.toLowerCase()] || "default";
}


export const formatOriginService = (s) => {
  if (!s) return null;

  
  const cleaned = String(s)
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  const map = {
    ai: "Airtime",
    airtime: "Airtime",
    air: "Airtime",
    mobile_data: "Mobile Data",
    mobiledata: "Mobile Data",
    data: "Mobile Data",
    electricity: "Electricity",
    power: "Electricity",
    tv: "TV Subscription",
    dstv: "TV Subscription",
    gotv: "TV Subscription",
    cable: "Cable",
    bills: "Bills",
    transfer: "Transfer",
    merchant: "Merchant Payment",
    betting: "Betting",
    springcash: "Springcash",
  };

  // Sort keys by length descending to prioritize longer matches first
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);

  // Exact match
  if (map[cleaned]) return map[cleaned];

  // Partial match
  for (const key of keys) {
    if (cleaned.includes(key)) return map[key];
  }

  // Fallback: title-case the cleaned string
  return cleaned
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
    .join(" ");
};
