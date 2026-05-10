import {
  FormatPhoneNum,
  AmountFormat,
} from "../../../amountbox/utils/PhoneUtils";

export const paymentMapper = {
  airtime: (airtime) => {
    const earned = airtime?.springcash;
    return [
      { label: "Amount", value: `₦${AmountFormat(airtime.amount)}` },
      { label: "Provider", icon: airtime.icon, value: airtime.provider },
      { label: "Phone Number", value: FormatPhoneNum(airtime.phone) },
      earned
        ? {
            label: "Springcash to Earn",
            value: `+₦${AmountFormat(earned)}`,
          }
        : null,
    ].filter(Boolean);
  },

  // mobile_data: (mobileData = {}) => {
  //   const earned = mobileData?.springcash;
  //   return [
  //     { label: "Amount", value: `₦${AmountFormat(mobileData.amount ?? 0)}` },
  //     { label: "Provider", value: mobileData.provider, icon: mobileData.icon },
  //     { label: "Phone Number", value: FormatPhoneNum(mobileData.phone ?? "") },
  //     { label: "Data Plan", value: mobileData.plan ?? "" },
  //     earned
  //       ? { label: "Springcash to Earn", value: `+₦${AmountFormat(earned)}` }
  //       : null,
  //   ].filter(Boolean);
  // },

  mobile_data: (mobileData = {}) => {
    const isRecom =
      mobileData.transactionSubtype === "recom_data" ||
      Boolean(mobileData.bundleId);


    const amountVal = Number.isFinite(Number(mobileData.amount))
      ? Number(mobileData.amount)
      : Number.isFinite(Number(mobileData.price))
      ? Number(mobileData.price)
      : Number(mobileData.priceLabel ?? 0) || 0;

    const earned = isRecom ? 0 : mobileData?.springcash;

    const base = [
      { label: "Amount", value: `₦${AmountFormat(amountVal ?? 0)}` },
      { label: "Provider", value: mobileData.provider, icon: mobileData.icon },
      { label: "Phone Number", value: FormatPhoneNum(mobileData.phone ?? "") },
    ];

    if (isRecom) {
     
      const planLabel =
        mobileData.title ?? mobileData.plan ?? mobileData.quotaLabel ?? "";
      const stockLabel =
        mobileData.stock != null
          ? `${mobileData.stock} Stocks left`
          : mobileData.stockBefore != null
          ? `${mobileData.stockBefore} Stocks left`
          : null;

      return [
        ...base,
        { label: "Data Plan", value: planLabel },
        mobileData.quotaLabel
          ? { label: "Quota", value: mobileData.quotaLabel }
          : null,
        mobileData.durationLabel
          ? { label: "Validity", value: mobileData.durationLabel }
          : null,
        stockLabel ? { label: "Stock", value: stockLabel } : null,
      ].filter(Boolean);
    } else {
      // standard mobile-data
      return [
        ...base,
        { label: "Data Plan", value: mobileData.plan ?? "" },
        earned
          ? { label: "Springcash to Earn", value: `+₦${AmountFormat(earned)}` }
          : null,
      ].filter(Boolean);
    }
  },

  tv: (tv) =>
    [
      { label: "Decoder Number", value: tv.decoderNumber },
      { label: "Package", value: tv.package },
      { label: "Amount", value: `₦${AmountFormat(tv.amount)}` },
      { label: "Provider", value: tv.provider, icon: tv.icon },
    ].filter(Boolean),
};
