import airtimeData from "../../assets/data/airtime_bundles.json";

export const getAirtimeOptions = (operatorId) => {
  const found = airtimeData.airtimeAmounts.find(
    (entry) => entry.operatorName === operatorId
  );
  return (
    found?.packages.map((pkg) => ({
      amount: Number(pkg.amount.value).toLocaleString(),
      cashback: pkg.amount.cashback,
    })) || []
  );
};
