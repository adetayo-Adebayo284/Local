// 1) normalize size string (e.g., "Gb" -> "GB")
export const normalizeSize = (s) =>
  s ? String(s).replace(/\s+/g, "").toUpperCase() : "";

// 2) figure out category
export const inferCategory = (categoryArg, planItem, payload) => {
  if (categoryArg) return String(categoryArg).trim();
  if (planItem?.category) return String(planItem.category).trim();

  const dayText = planItem?.day ?? payload.day ?? "";
  if (/week/i.test(dayText)) return "Weekly";
  if (/month/i.test(dayText)) return "Monthly";
  if (/day/i.test(dayText)) return "Daily";
  return "";
};

// 3) build a smart plan title
export const buildPlanTitle = (planItem, payload, inferredCategory) => {
  const volume = planItem?.volume ?? "";
  const size = normalizeSize(planItem?.size ?? "");
  const volumeSize = `${volume}${size ? ` ${size}` : ""}`.trim();

  return (
    (planItem && (planItem.title || planItem.description)) ||
    (volumeSize && inferredCategory
      ? `${volumeSize} ${inferredCategory} Plan`
      : volumeSize) ||
    payload.plan ||
    null
  );
};

// 4) normalize provider name/icon
export const normalizeProvider = (providerRaw) => ({
  name:
    providerRaw?.name ??
    providerRaw?.providerName ??
    providerRaw?.label ??
    (typeof providerRaw === "string" ? providerRaw : null),
  icon: providerRaw?.src ?? providerRaw?.icon ?? null,
});

export const normalizeMobileProvIcon = (icon) => {
  // keep same behavior as your inline code: short safe string
  if (icon === undefined || icon === null) return "default.png";
  if (typeof icon === "string") return icon;
  if (typeof icon === "number") return String(icon);
  if (typeof icon === "object") {
    if (icon.filename) return String(icon.filename);
    if (icon.name) return String(icon.name);
    try {
      return JSON.stringify(icon);
    } catch {
      return "default.png";
    }
  }
  return "default.png";
};

export const normalizeMobileLabelIc = (v) => {
  return v === true || v === "true" || v === 1 || v === "1";
};

/**
 * Exactly reproduces the inline normalization you had before extraction.
 * Keep it small and predictable.
 */

export const normalizeMobileDataItems = ({
  planItem = {},
  phone = "",
  payAmount = 0,
  springcashValue = 0,
  providerName = "",
  providerIconRaw = null,
}) => {
  const providerIcon =
    typeof providerIconRaw === "string"
      ? providerIconRaw
      : providerIconRaw && providerIconRaw.filename
      ? String(providerIconRaw.filename)
      : String(providerIconRaw ?? "default.png");

  return {
    phone: phone ?? "",
    amount: payAmount ?? 0,
    provider: providerName ?? "",
    icon: normalizeMobileProvIcon(providerIcon),
    springcash: springcashValue ?? 0,
    transactionType: "mobile_data",

    plan: planItem.plan ?? planItem.title ?? planItem.id ?? "",
    title: planItem.title ?? "",
    description: planItem.description ?? "",
    category: planItem.category ?? planItem.type ?? "",
    validity: planItem.validity ?? planItem.day ?? planItem.duration ?? "",
    volume: String(planItem.volume ?? planItem.quota ?? ""),
    size: planItem.size ?? planItem.unit ?? "",
    label: planItem.label ?? "",
    labelIcon: normalizeMobileLabelIc(planItem.labelIcon),
    providerBonus: planItem.providerBonus ?? null,

    _rawItem: planItem,
  };
};

/* THIS IS FOR HANDLE PAYMENT */

// pure helper — no side effects, easy to unit-test
export const buildNormalizedItem = ({
  source, // 'catalog' | 'recom'
  item,
  phone,
  providerRaw,
  inputValue,
  operatorToFetch,
  parseAmount,
  calculateSpringCash,
  normalizeProvider,
  normalizeMobileDataItems,
  normalizedRecomData,
  normalizeBundle,
}) => {
  // small helper to parse numeric-ish strings to numbers
  const safeParseNumber = (v) => {
    if (v == null) return null;
    if (typeof v === "number") return v;
    const s = String(v);
    const m = s.match(/[\d,.]+/);
    if (!m) return null;
    const n = Number(m[0].replace(/,/g, ""));
    return Number.isNaN(n) ? null : n;
  };

  if (source === "catalog") {
    const phoneNumber = phone ?? item.phone ?? "";
    const payAmount =
      typeof parseAmount === "function"
        ? parseAmount(item.amount)
        : safeParseNumber(item.amount) ?? 0;
    const springcashValue =
      typeof calculateSpringCash === "function"
        ? calculateSpringCash(payAmount)
        : null;

    const { name: providerName, icon: providerIconRaw } = normalizeProvider(
      providerRaw ?? item.provider ?? ""
    );

    return normalizeMobileDataItems({
      planItem: item,
      phone: phoneNumber,
      payAmount,
      springcashValue,
      providerName,
      providerIconRaw,
    });
  }
  console.log("RAW item:", item);
  // ---------- recom branch ----------
  const providerCandidate =
    item.provider ?? item.operatorName ?? operatorToFetch ?? "MTN";
  const { name: providerName, icon: providerIconRaw } =
    normalizeProvider(providerCandidate);

  // 1) get recom-normalizer output (if available)
  const recomFromUtil =
    typeof normalizedRecomData === "function"
      ? normalizedRecomData(item, {
          phone: inputValue,
          operator: operatorToFetch,
          parseAmountFunc: parseAmount,
          normalizeProviderFunc: normalizeProvider,
        })
      : { ...item };

  // 2) attempt to get bundle-normalized shape (if you have normalizeBundle util)
  const bundleFromUtil =
    typeof normalizeBundle === "function"
      ? normalizeBundle(item._raw ?? item)
      : null;

  // 3) derive fields preferring recomFromUtil -> bundleFromUtil -> raw item
  const title =
    recomFromUtil.title ??
    bundleFromUtil?.title ??
    item.title ??
    item.label ??
    item.name ??
    `Plan ${item.id ?? ""}`;

  const quotaLabel =
    recomFromUtil.quotaLabel ??
    bundleFromUtil?.quotaLabel ??
    item.quota ??
    item.volume ??
    item.size ??
    null;

  const quotaAmount =
    recomFromUtil.quotaAmount ??
    bundleFromUtil?.quotaAmount ??
    safeParseNumber(item.quota ?? item.volume ?? item.size ?? null) ??
    null;

  const durationLabel =
    recomFromUtil.durationLabel ??
    bundleFromUtil?.durationLabel ??
    item.duration ??
    item.validity ??
    null;

  const durationAmount =
    recomFromUtil.durationAmount ??
    bundleFromUtil?.durationAmount ??
    safeParseNumber(item.duration ?? item.validity ?? null) ??
    null;

  // amount normalization: prefer parseAmount if given; else try fields in order
  const amountCandidates = [
    recomFromUtil.amount,
    recomFromUtil.price,
    bundleFromUtil?.price,
    bundleFromUtil?.priceLabel,
    item.price,
    item.amount,
    item.value,
  ];

  let amountNumeric = null;
  if (typeof parseAmount === "function") {
    // prefer parseAmount against available raw candidate
    const rawCandidate = amountCandidates.find((c) => c != null);
    amountNumeric = rawCandidate != null ? parseAmount(rawCandidate) : null;
  } else {
    // fallback to safeParseNumber over candidates
    for (const c of amountCandidates) {
      const n = safeParseNumber(c);
      if (n != null) {
        amountNumeric = n;
        break;
      }
    }
  }
  amountNumeric = amountNumeric ?? 0;

  const price =
    recomFromUtil.price ??
    bundleFromUtil?.price ??
    safeParseNumber(item.price ?? item.amount ?? null) ??
    null;

  const priceLabel =
    recomFromUtil.priceLabel ??
    bundleFromUtil?.priceLabel ??
    String(item.price ?? item.amount ?? "") ??
    "";

  const normalized = {
    // identity
    bundleId: recomFromUtil.bundleId ?? item.id ?? item._id ?? null,
    transactionSubtype: recomFromUtil.transactionSubtype ?? "recom_data",

    // provider / icon
    provider:
      recomFromUtil.provider ?? bundleFromUtil?.provider ?? providerName,
    icon: recomFromUtil.icon ?? bundleFromUtil?.icon ?? providerIconRaw,

    // phone + display fields
    phone: inputValue ?? recomFromUtil.phone ?? item.phone ?? "",

    // plan / labels expected by paymentMapper & receipt view
    title,
    plan: title,

    quotaLabel: quotaLabel || null,
    quotaAmount: quotaAmount ?? null,
    durationLabel: durationLabel || null,
    durationAmount: durationAmount ?? null,

    // expose volume/validity for downstream code
    volume: quotaLabel ?? (quotaAmount != null ? String(quotaAmount) : null),
    validity:
      durationLabel ?? (durationAmount != null ? String(durationAmount) : null),

    // pricing
    amount: amountNumeric,
    price: price,
    priceLabel: priceLabel,

    // preserve raw for anything else
    _raw: recomFromUtil._raw ?? bundleFromUtil?._raw ?? item,
  };

  // final safety (ensure provider/icon present)
  normalized.icon = normalized.icon ?? providerIconRaw;
  normalized.provider = normalized.provider ?? providerName;

  return normalized;
};

export const createHandleDataPayment =
  ({
    dispatch,
    setMobileDataDetailsAction,
    navigation,
    buildNormalizedItemFn = buildNormalizedItem,
    parseAmount,
    calculateSpringCash,
    normalizeProvider,
    normalizeMobileDataItems,
    normalizedRecomData,
    normalizeBundle, // optional
    getInputValue = () => "",
    getOperatorToFetch = () => null,
  }) =>
  async ({ source, item, phone = null, provider = null }) => {
    try {
      // Build normalized item
      const normalized = buildNormalizedItemFn({
        source,
        item,
        phone,
        providerRaw: provider,
        inputValue: getInputValue(),
        operatorToFetch: getOperatorToFetch(),
        parseAmount,
        calculateSpringCash,
        normalizeProvider,
        normalizeMobileDataItems,
        normalizedRecomData,
        normalizeBundle,
      });

      // Dispatch normalized data to redux
      dispatch(setMobileDataDetailsAction(normalized));

      // Navigate directly to payment summary
      navigation.navigate("PaymentSummarySheet", {
        type: "mobile_data",
        mobileData: normalized,
        sheetHeight: 550,
      });
    } catch (err) {
      console.error("createHandleDataPayment error:", err);
    }
  };
