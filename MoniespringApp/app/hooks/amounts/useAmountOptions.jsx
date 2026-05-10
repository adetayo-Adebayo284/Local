// useAmountOptions.jsx

import { useState, useEffect } from "react";
import airtimeData from "../../../assets/data/airtime_bundles.json";

export const useAmountOptions = (operatorId) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getAirtimeOptions = () => {
      try {
        const found = airtimeData.airtimeAmounts.find(
          (entry) => entry.operatorName === operatorId
        );

        const formatted =
          found?.packages.map((pkg) => ({
            amount: Number(pkg.amount.value).toLocaleString(),
            cashback: pkg.amount.cashback,
          })) || [];

        setOptions(formatted);
      } catch (error) {
        console.error("Failed to load airtime data", error);
      } finally {
        setLoading(false);
      }
    };

    if (operatorId) getAirtimeOptions();
  }, [operatorId]);

  return { options, loading };
};
