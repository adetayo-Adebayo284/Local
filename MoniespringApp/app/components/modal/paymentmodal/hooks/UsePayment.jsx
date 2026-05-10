import { useState, useEffect } from "react";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { FetchUserWallet } from "../../../../utils/wallet/FetchUserWallet";

export default function usePaymentMethods(purchaseAmount) {
  const { user } = useUser();
  const userId = user?.appwriteId;

  const [methods, setMethods] = useState([]);
  const [availableSpringCash, setavailableSpringCash] = useState(0);
  const [totalBalance, setTotalBalance] = useState(0);
  const [showAddMoney, setShowAddMoney] = useState(false);

  useEffect(() => {
    if (!userId) return; 

    const fetchBalances = async () => {
      try {
        const wallet = await FetchUserWallet(userId);
        if (!wallet) return;

        const mainBal = wallet.mainBalance / 100;
        const referralBal = wallet.referralBalance / 100;
        const springCash = (wallet.springCash ?? 0) / 100;

        const combinedTotal = mainBal + referralBal;
        console.log("combinedTotal:", combinedTotal);
        console.log("purchaseAmount:", purchaseAmount);
        console.log(
          "combinedTotal < purchaseAmount:",
          combinedTotal < purchaseAmount
        );

        setMethods([
          {
            id: "balance",
            type: "Wallet Balance",
            balance: mainBal,
            onAddMoney: () => console.log("Add Money Wallet"),
          },
          {
            id: "referral",
            type: "Referral Balance",
            balance: referralBal,
          },
        ]);

        setTotalBalance(combinedTotal);
        setShowAddMoney(combinedTotal < (purchaseAmount ?? 0));
        setavailableSpringCash(springCash);
      } catch (error) {
        console.error("Failed to fetch wallet balances:", error);
      }
    };

    fetchBalances();
  }, [purchaseAmount, userId]);

  return {
    methods,
    availableSpringCash,
    totalBalance,
    showAddMoney,
  };
}

// Parse amount
export const parseAmount = (input) => {
  if (input == null) return 0;
  if (typeof input === "number") return input;

  const digitsAndDots = String(input).replace(/[^0-9.]/g, "");
  const singleDot = digitsAndDots.replace(/\.(?=.*\.)/g, "");
  const n = Number(singleDot);
  return isNaN(n) ? 0 : n;
};

// Format currency for UI
export const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value ?? 0);
};
