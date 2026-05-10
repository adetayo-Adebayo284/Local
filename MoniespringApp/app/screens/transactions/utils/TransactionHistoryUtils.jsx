// screens/transactions/utils/HistoryUtils.js
import { v4 as uuidv4 } from "uuid";
import { Colors } from "../../../constants/Colors";
import {
  TransactionStatus,
  TransactionType,
} from "../constants/TransactionEnums";

const norm = (v) => (typeof v === "string" ? v.toLowerCase() : "");

const hexToHsla = (hex, alpha = 0.2) => {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `hsla(${rgbToHsl(r, g, b).h}, ${rgbToHsl(r, g, b).s}%, ${
    rgbToHsl(r, g, b).l
  }%, ${alpha})`;
};

const rgbToHsl = (r, g, b) => {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h,
    s,
    l = (max + min) / 2;

  if (max === min) h = s = 0;
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
};

/** Map of transaction status -> color */
export const transactionStatusColors = {
  [TransactionStatus.SUCCESS]: {
    text: Colors.sucess,
    bg: hexToHsla("#00b876", 0.06),
  },
  [TransactionStatus.FAILED]: {
    text: Colors.failed,
    bg: hexToHsla("#DC0C48", 0.06),
  },
  [TransactionStatus.REVERSED]: {
    text: Colors.reversed,
    bg: hexToHsla("#9e98b3", 0.06),
  },
  [TransactionStatus.PENDING]: {
    text: Colors.pending2,
    bg: hexToHsla("#FF9100", 0.06),
  },
};

/** Return "+" for inflow (or reversed), "-" for outflow */
export const getTransactionSign = (item) => {
  const status = norm(item?.status);
  if (status === TransactionStatus.REVERSED) return "+";
  return item?.type === TransactionType.INFLOW ? "+" : "-";
};

/** Amount color */

export const getTransactionAmountColor = (item, theme) => {
  if (item?.type === TransactionType.INFLOW) return Colors.sucess;
  return theme.text;
};

/** Title formatting */
export const formatTransactionTitle = (item, opts = {}) => {
  if (!item?.title) return "";

  // handle transfers
  if (item.label === "transfer_to" || item.label === "transfer_from") {
    const [prefix, prefix2, ...rest] = item.title.split(" ");
    return `${prefix} ${prefix2} ${rest.join(" ").toUpperCase()}`;
  }

  // handle springcash reward wording
  if (item.title.startsWith("Springcash Reward")) {
    // e.g. "Springcash Reward (Airtime)"
    const match = item.title.match(/\(([^)]+)\)/); // grabs "Airtime"
    const service = match ? match[1] : "unknown";

    if (opts.springcashOnly) {
      return `Reward from ${service}`;
    }
  }

  return item.title;
};

// 24-digit numeric: YYMMDDHHMMSS (12) + 12 random digits = 24

export const generateTransactionNo = () => {
  const d = new Date();
  const YY = String(d.getFullYear()).slice(-2); // "25"
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  const DD = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");

  const datePart = `${YY}${MM}${DD}${hh}${mm}${ss}`; // 12 chars
  const randPart = Math.floor(Math.random() * 1e12)
    .toString()
    .padStart(12, "0"); // 12 digits

  const txn = `${datePart}${randPart}`; // exactly 24 digits
  return txn;
};

/** Normalize status strings so your filters work consistently */
export const normalizeStatus = (raw = "") => {
  const s = String(raw).toLowerCase();
  if (["success", "successful"].includes(s)) return "success";
  if (["fail", "failed", "error"].includes(s)) return "failed";
  if (["pending", "processing"].includes(s)) return "pending";
  if (["refund", "refunded"].includes(s)) return "refunded";
  if (["reverse", "reversed"].includes(s)) return "reverse";
  return s || "failed";
};

const pad2 = (n) => String(n).padStart(2, "0");

/** Get ordinal suffix for a day number */
const getOrdinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

/** Turns a JS Date (or timestamp) into your "Nov 2nd" + "20:34:11" parts */
export const formatDateParts = (dInput = Date.now()) => {
  const d = dInput instanceof Date ? dInput : new Date(dInput);
  const date = `${d.toLocaleString("default", { month: "short" })} ${getOrdinal(
    d.getDate()
  )}`; // e.g. "Nov 2nd"

  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(
    d.getSeconds()
  )}`;

  const monthYearTitle = d.toLocaleString("default", {
    month: "short",
    year: "numeric",
  }); // e.g. "Nov 2024"

  return { date, time, monthYearTitle };
};

export const generateTransactionDate = (input = Date.now()) => {
  const d = input instanceof Date ? input : new Date(input);
  const date = `${d.toLocaleString("default", { month: "short" })} ${getOrdinal(
    d.getDate()
  )} ${d.getFullYear()}`; // e.g. "Sep 1st 2025"

  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(
    d.getSeconds()
  )}`; // e.g. "18:17:12"

  return `${date} ${time}`; // "Sep 1st 2025 18:17:12"
};

export const buildHistoryItem = ({
  label,
  title,
  amount,
  status,
  type,
  icon,
  timestamp = Date.now(),
  serviceKey,
  transactionType,
  date,
  meta = {},
  svc = {},
  creditedAccount,
}) => {
  const { date: splitDate, time } = formatDateParts(timestamp);

  // canonical tx id: prefer explicit meta.transactionNo -> svc.transactionNo -> ''
  const txFromMeta = meta?.transactionNo || (svc && svc.transactionNo) || "";

  const mergedMeta = { ...meta, ...svc, transactionNo: txFromMeta };

  return {
    id: uuidv4(),
    label,
    title,
    date: date || generateTransactionDate(timestamp) || splitDate,
    time,
    amount,
    status: normalizeStatus ? normalizeStatus(status) : status,
    type,
    icon,
    timestamp,
    serviceKey,
    transactionType,
    creditedAccount,
    meta: mergedMeta,
    transactionNo: txFromMeta, // top-level canonical field for easy lookup
  };
};

/** Group a flat array of items (above shape) into your section structure */
export const groupIntoSections = (items = []) => {
  const buckets = new Map();
  items.forEach((item) => {
    const { monthYearTitle } = formatDateParts(item.timestamp);
    if (!buckets.has(monthYearTitle)) buckets.set(monthYearTitle, []);
    buckets.get(monthYearTitle).push(item);
  });

  // Sort section titles by actual date (desc)
  const sorted = Array.from(buckets.entries()).sort((a, b) => {
    const aDate = new Date(a[0]);
    const bDate = new Date(b[0]);
    return bDate - aDate;
  });

  return sorted.map(([title, data]) => ({
    title, // e.g. "Nov 2024"
    data, // items inside this month
  }));
};

/* HELPER FOR PAYMENT METHOD */
export function getPaymentMethods({
  usedSpring = 0,
  needFromWallet = 0,
  usedCard = 0,
}) {
  const methods = [];
  if (usedSpring > 0) methods.push("Springcash");
  if (needFromWallet > 0) methods.push("Wallet");
  if (usedCard > 0) methods.push("Card");
  return methods.length > 0 ? methods.join(" + ") : "Unknown";
}
