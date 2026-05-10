import { FormatPhoneNum } from "../../../components/amountbox/utils/PhoneUtils";
import { copyToClipboard } from "../utils/TransactionUtils";
import { RECEIPT_SERVICE_LABELS } from "../components/TransactionFilterMap";

const DETAILS_CONFIG = {
  springcash: (details, typeLabel) => {
    const originService = details?.originService || "unknown";
    const bonusLabel = `${originService} purchase`;

    return [
      {
        label: "Receive Account",
        icon: require("../../../../assets/images/iconlist/rightarrow-ic.png"),
        iconPosition: "afterValue",
        pressable: true,
        iconSize: { width: 14, height: 14 },
        navigateTo: "SpringCashHistory",
        navigateParams: { details },
        value: details?.creditedAccount || "N/A",
      },
      { label: "Bonus From", value: bonusLabel },
      { label: "Transaction No.", value: details?.transactionNo || "" },
      { label: "Transaction Date", value: details?.date || "" },
    ];
  },

  airtime: (details, typeLabel) => [
    {
      label: "Recipient Mobile",
      value: details?.phone ? FormatPhoneNum(String(details.phone)) : "N/A",
    },
    { label: "Transaction Type", value: typeLabel },
    { label: "Payment Method", value: details?.paymentMethod || "N/A" },
    {
      label: "Transaction No.",
      value: details?.transactionNo || "",
      icon: require("../../../../assets/images/iconlist/clipboard.png"),
      pressable: !!details?.transactionNo,
      onPress: () => {
        if (details?.transactionNo) copyToClipboard(details.transactionNo);
      },
      iconPosition: "afterValue",
      iconSize: { width: 14, height: 14 },
    },
    { label: "Transaction Date", value: details?.date || "N/A" },
  ],

  mobile_data: (details, typeLabel) => {
    const isRecom =
      String(details?.transactionSubtype || "").toLowerCase() === "recom_data";

    const quotaLabel = isRecom
      ? details?.quotaLabel && String(details.quotaLabel).trim()
        ? String(details.quotaLabel).trim()
        : details?.volume
        ? `${details.volume}${details.size ? ` ${details.size}` : ""}`
        : ""
      : ""; // normal mobile_data: do not show quota

    const validityLabel = isRecom
      ? details?.durationLabel && String(details.durationLabel).trim()
        ? String(details.durationLabel).trim()
        : details?.validity ?? ""
      : ""; // normal mobile_data: do not show validity

    return [
      {
        label: "Recipient Mobile",
        value: details?.phone ? FormatPhoneNum(String(details.phone)) : "N/A",
      },
      { label: "Data Type", value: details?.plan || details?.title || "N/A" },
      // merge quota + validity into one field
      isRecom && (quotaLabel || validityLabel)
        ? {
            label: "Data Bundle",
            value: [quotaLabel, validityLabel].filter(Boolean).join(" • "),
          }
        : null,
      { label: "Transaction Type", value: typeLabel },
      { label: "Payment Method", value: details?.paymentMethod || "Wallet" },
      { label: "Transaction No.", value: details?.transactionNo || "" },
      { label: "Transaction Date", value: details?.date || "" },
    ].filter(Boolean);
  },

  electricity: (details, typeLabel) => [
    { label: "Meter No.", value: details?.meterNo || "" },
    { label: "Disco", value: details?.provider || "" },
    { label: "Transaction Type", value: typeLabel },
    { label: "Payment Method", value: "Wallet" },
    { label: "Transaction No.", value: details?.transactionNo || "" },
    { label: "Transaction Date", value: details?.date || "" },
  ],
};

// Updated function to accept navigation
export const getPaymentDetailsData = (details, serviceType, navigation) => {
  const normalizedType = (serviceType || "").toLowerCase();
  const typeLabel =
    RECEIPT_SERVICE_LABELS[normalizedType] || serviceType || "Unknown";

  if (DETAILS_CONFIG[normalizedType]) {
    return DETAILS_CONFIG[normalizedType](details || {}, typeLabel, navigation);
  }

  // Fallback
  return [
    { label: "Transaction Type", value: typeLabel },
    { label: "Transaction No.", value: details?.transactionNo || "" },
  ];
};
