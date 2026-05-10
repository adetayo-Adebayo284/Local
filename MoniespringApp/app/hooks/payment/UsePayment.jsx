import { useState, useEffect } from "react";

export default function usePaymentMethods(purchaseAmount) {
  const [methods, setMethods] = useState([]);
  const [availableCashback, setAvailableCashback] = useState(0);
  const [totalBalance, setTotalBalance] = useState(0);
  const [showAddMoney, setShowAddMoney] = useState(false);

  useEffect(() => {
    const fetchBalances = async () => {
      const wallet = 1800;
      const referral = 100;
      const cashback = 100;

      const combinedTotal = wallet + referral;

      setMethods([
        {
          id: "balance",
          type: "Wallet Balance",
          balance: `₦${wallet}`,
          onAddMoney: () => console.log("Add Money Wallet"),
        },
        {
          id: "referral",
          type: "Referral Balance",
          balance: `₦${referral}`,
        },
      ]);

      setTotalBalance(combinedTotal);
      setShowAddMoney(combinedTotal < purchaseAmount);
      setAvailableCashback(cashback);
    };

    fetchBalances();
  }, [purchaseAmount]);

  return { methods, availableCashback, totalBalance, showAddMoney };
}
