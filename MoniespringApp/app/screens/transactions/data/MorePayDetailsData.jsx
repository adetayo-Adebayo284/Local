import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";

export const getMorePayDetails = (details, serviceType) => {
  const normalizedType = (serviceType || "").toLowerCase();
  const showSpringcash = details?.status?.toLowerCase() === "success";

  switch (normalizedType) {
    case "airtime":
    case "mobile_data": {
      if (!showSpringcash) return [];

      const rows = [];

      // Springcash used
      if (details?.usedSpring > 0) {
        rows.push({
          label: "Amount",
          value: `₦${AmountFormat(details?.amount || 0)}`,
        });
        rows.push({
          label: "Springcash Used",
          value: `-₦${AmountFormat(details?.usedSpring)}`,
        });
        rows.push({
          label: "Payment Amount",
          value: `₦${AmountFormat(details?.paidFromWallet || 0)}`,
        });
      }

      // Springcash earned
      if (details?.springcash > 0) {
        rows.push({
          label: "Springcash Earned",
          value: `+₦${AmountFormat(details?.springcash)}`,
          icon: require("../../../../assets/images/iconlist/rightarrow-ic.png"),
          iconPosition: "afterValue",
          pressable: true,
          navigateTo: "SpringCashHistory",

          iconSize: { width: 14, height: 14 },
          useTint: true,
        });
      }

      return rows;
    }

    case "electricity":
      return [
        {
          label: "Units Purchased",
          value: `${details?.units || 0} kWh`,
        },
      ];

    default:
      return [];
  }
};
