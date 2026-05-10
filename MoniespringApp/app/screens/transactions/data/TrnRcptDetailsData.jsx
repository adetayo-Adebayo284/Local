import { FormatPhoneNum } from "../../../components/amountbox/utils/PhoneUtils";
import { RECEIPT_SERVICE_LABELS } from "../components/TransactionFilterMap";

export const TrnRcptDetailsData = (details, serviceType) => {
  const normalizedType = (serviceType || "").toLowerCase();
  const typeLabel =
    RECEIPT_SERVICE_LABELS[normalizedType] || serviceType || "Unknown";

  switch (normalizedType) {
    case "airtime":
      return [
        { label: "Transaction Type", value: typeLabel },
        { label: "Network Provider", value: details?.provider || "Unknown" },
        {
          label: "Recipient Mobile",
          value: FormatPhoneNum(String(details?.phone || "N/A")),
        },
        { label: "Transaction No.", value: details?.transactionNo || "N/A" },
      ];

    case "mobile_data": {
     
      const isRecom =
        String(details?.transactionSubtype || "")
          .trim()
          .toLowerCase() === "recom_data";

      const quotaLabel = isRecom
        ? details?.quotaLabel && String(details.quotaLabel).trim()
          ? String(details.quotaLabel).trim()
          : details?.volume
          ? `${details.volume}${details.size ? ` ${details.size}` : ""}`
          : ""
        : "";

      const validityLabel = isRecom
        ? details?.durationLabel && String(details.durationLabel).trim()
          ? String(details.durationLabel).trim()
          : details?.validity ?? ""
        : "";

      return [
        { label: "Transaction Type", value: typeLabel },
        {
          label: "Recipient Mobile",
          value: FormatPhoneNum(String(details?.phone || "N/A")),
        },
        { label: "Network Provider", value: details?.provider || "Unknown" },

        isRecom && (quotaLabel || validityLabel)
          ? {
              label: "Data Bundle",
              value: [quotaLabel, validityLabel].filter(Boolean).join(" • "),
            }
          : {
              label: "Data Bundle",
              value: details?.plan || details?.title || "N/A",
            },
        { label: "Transaction No.", value: details?.transactionNo || "N/A" },
      ].filter(Boolean);
    }

    case "electricity":
      return [
        { label: "Transaction Type", value: typeLabel },
        { label: "Network Provider", value: details?.provider || "Unknown" },
        { label: "Meter No.", value: details?.meterNo || "N/A" },
        { label: "Transaction No.", value: details?.transactionNo || "N/A" },
      ];

    default:
      return [
        { label: "Transaction Type", value: typeLabel },
        { label: "Network Provider", value: details?.provider || "Unknown" },
        {
          label: "Recipient Mobile",
          value: FormatPhoneNum(String(details?.phone || "N/A")),
        },
        { label: "Transaction No.", value: details?.transactionNo || "N/A" },
      ];
  }
};
