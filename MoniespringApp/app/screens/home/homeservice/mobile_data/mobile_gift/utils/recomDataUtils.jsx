import {
  normalizeProviderKey,
  SERVICE_PROVIDER_ICONS,
  SERVICE_PROVIDER_NAMES,
} from "../../../../../transactions/components/TransactionFilterMap";

export const parseNumber = (s) => {
  if (s == null) return null;
  const m = String(s).match(/[\d,.]+/);
  if (!m) return null;
  const num = Number(String(m[0]).replace(/,/g, ""));
  return Number.isNaN(num) ? null : num;
};

export const parseQuota = (quotaStr = "") => {
  const m = String(quotaStr)
    .trim()
    .match(/([\d,.]+)\s*([a-zA-Z]+)/);
  if (!m)
    return { quotaAmount: null, quotaUnit: null, quotaLabel: quotaStr || null };
  const amount = Number(m[1].replace(/,/g, ""));
  const unit = m[2].toUpperCase();
  return {
    quotaAmount: Number.isNaN(amount) ? null : amount,
    quotaUnit: unit,
    quotaLabel: quotaStr,
  };
};

export const parseDuration = (durStr = "") => {
  const m = String(durStr)
    .trim()
    .match(/([\d,.]+)\s*([a-zA-Z]+)/);
  if (!m)
    return {
      durationAmount: null,
      durationUnit: null,
      durationLabel: durStr || null,
    };
  const amount = Number(m[1].replace(/,/g, ""));
  const unit = (m[2].charAt(0).toUpperCase() + m[2].slice(1)).replace(/-$/, "");
  return {
    durationAmount: Number.isNaN(amount) ? null : amount,
    durationUnit: unit,
    durationLabel: durStr,
  };
};

export const parsePrice = (priceStr = "") => {
  const n = parseNumber(priceStr);
  return {
    price: n === null ? null : Math.round(n),
    priceLabel: priceStr ?? null,
  };
};

export const parseStock = (stockStr = "") => {
  const n = parseNumber(stockStr);
  if (n != null)
    return {
      stock: Math.max(0, Math.floor(n)),
      stockLabel: stockStr ?? `${n} Stocks left`,
    };
  if (String(stockStr).toLowerCase().includes("out"))
    return { stock: 0, stockLabel: stockStr };
  return { stock: null, stockLabel: stockStr ?? null };
};

export const normalizeBundle = (raw = {}) => {
  const { quotaAmount, quotaUnit, quotaLabel } = parseQuota(
    raw.quota ?? raw.volume ?? raw.size ?? ""
  );
  const { durationAmount, durationUnit, durationLabel } = parseDuration(
    raw.duration ?? raw.validity ?? raw.day ?? ""
  );
  const { price, priceLabel } = parsePrice(raw.price ?? raw.amount ?? "");
  const { stock, stockLabel } = parseStock(raw.stockleft ?? raw.stock ?? "");

  return {
    id: raw.id ?? raw._id ?? null,
    title: (raw.title ?? raw.category ?? raw.name ?? "").toString(),
    quotaAmount,
    quotaUnit,
    quotaLabel,
    durationAmount,
    durationUnit,
    durationLabel,
    price,
    priceLabel,
    stock,
    stockLabel,
    _raw: raw,
  };
};

export function _safeParseNumber(v) {
  if (v == null) return null;
  if (typeof v === "number") return v;
  const s = String(v);
  const m = s.match(/[\d,.]+/);
  if (!m) return null;
  const n = Number(m[0].replace(/,/g, ""));
  return Number.isNaN(n) ? null : n;
}

export function normalizedRecomData(
  item = {},
  { phone = "", operator = null, parseAmountFunc = null } = {}
) {
  const rawAmount = item.price ?? item.amount ?? item.value ?? "";
  const amountNumeric =
    typeof parseAmountFunc === "function"
      ? parseAmountFunc(rawAmount)
      : _safeParseNumber(rawAmount) ?? 0;

  //  Normalize provider key
  const rawProvider = item.provider ?? item.operatorName ?? operator ?? "MTN";

  const providerKey = normalizeProviderKey(rawProvider); 
  const providerName = SERVICE_PROVIDER_NAMES[providerKey] ?? rawProvider;
  const providerIcon = SERVICE_PROVIDER_ICONS[providerKey] ?? null;

  return {
    id: item.id ?? item._id ?? null,
    bundleId: item.id ?? item._id ?? null,
    title: item.title ?? item.label ?? `Plan ${item.id ?? ""}`,

    price: amountNumeric,
    amount: amountNumeric,
    priceLabel: String(rawAmount ?? ""),

    quotaLabel: item.quota ?? item.volume ?? "",
    quotaAmount: _safeParseNumber(item.quota ?? item.volume ?? null),
    quotaUnit:
      (item.size ?? (item.quota || "").replace(/[\d,.]/g, "").trim()) || "",

    durationLabel: item.duration ?? item.validity ?? "",
    durationAmount: _safeParseNumber(item.duration ?? item.validity ?? null),
    durationUnit:
      String(item.duration ?? item.validity ?? "")
        .replace(/[\d,.]/g, "")
        .trim() || "",

    provider: providerName,
    icon: providerIcon,
    phone: phone ?? item.phone ?? "",

    transactionSubtype: "recom_data",

    _raw: item._raw ?? item,
  };
}
