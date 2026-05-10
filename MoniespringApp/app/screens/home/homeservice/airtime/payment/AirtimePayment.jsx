import { applyPaymentDeductions } from "../../../../../Redux/utils/applyPaymentDeductions.jsx";
import { setAirtimeDetails } from "../redux/airtimeSlice.js";
import {
  setCurrentTransaction,
  addTransactionToHistory,
} from "../../../../../Redux/utils/TransactionSlice.jsx";
import {
  generateTransactionDate,
  generateTransactionNo,
  buildHistoryItem,
  getPaymentMethods,
} from "../../../../transactions/utils/TransactionHistoryUtils.jsx";

import { saveAirtimeTransaction } from "../service/airtimeService.jsx";
import { creditSpringcashDelayed } from "../../../../springasset/redux/SpringcashSlice.jsx";

export const processAirtimePayment =
  ({
    cost,
    applySpringCash = false,
    springcashEarned = 0,
    phone,
    provider,
    icon,
    status = "",
    usersDocId,
  }) =>
  (dispatch, getState) => {
    console.log("[Airtime] incoming props:", {
      cost,
      phone,
      provider,
      status,
      springcashEarned,
      usersDocId,
    });

    const { ok, error, usedSpring, paidFromWallet } = applyPaymentDeductions({
      dispatch,
      getState,
      cost,
      applySpringCash,
      springcashEarned,
      status,
      originService: "airtime",
      usersDocId,
    });

    if (!ok) return { ok, error };

    const paymentMethod = getPaymentMethods({
      usedSpring,
      needFromWallet: paidFromWallet,
      usedCard: 0,
    });

    const transactionNo = generateTransactionNo();
    const date = generateTransactionDate();
    const timestamp = Date.now();

    const svc = {
      phone,
      amount: cost,
      provider,
      icon: icon ? icon.filename || "default.png" : "default.png",
      springcash: springcashEarned,
      transactionNo,
      date,
      status,
      paymentMethod,
      transactionType: "airtime",
      usedSpring,
      paidFromWallet,
    };

    dispatch(setAirtimeDetails(svc));

    const historyItem = buildHistoryItem({
      label: "airtime",
      title: "Airtime",
      amount: cost,
      status,
      type: "outflow",
      icon: "Airtime",
      timestamp,
      meta: { phone, provider, transactionNo },
      svc,
      paymentMethod,
      usedSpring,
      paidFromWallet,
    });

    dispatch(
      setCurrentTransaction({ serviceKey: "airtime", details: historyItem })
    );
    dispatch(addTransactionToHistory(historyItem));

    if (status.toLowerCase() === "success" && usersDocId) {
      saveAirtimeTransaction(svc, usersDocId)
        .then((res) => console.log("[Airtime] Saved to Appwrite:", res.$id))
        .catch((err) =>
          console.error("[Airtime] Failed to save Airtime transaction:", err)
        );
    }

    if (
      status.toLowerCase() === "success" &&
      usersDocId &&
      Number(springcashEarned) > 0
    ) {
      dispatch(
        creditSpringcashDelayed({
          amount: springcashEarned,
          originService: "airtime",
          usersDocId,
          originTransactionNo: transactionNo,
          delay: 2000,
        })
      );
    }

    return { ok: true, usedSpring, paidFromWallet };
  };
