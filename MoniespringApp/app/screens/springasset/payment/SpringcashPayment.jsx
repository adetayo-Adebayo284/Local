import { creditAndSync, ACCOUNT } from "../../../Redux/store/walletSlice.jsx";
import {
  generateTransactionDate,
  generateTransactionNo,
  buildHistoryItem,
} from "../../transactions/utils/TransactionHistoryUtils.jsx";
import { addTransactionToHistory } from "../../../Redux/utils/TransactionSlice.jsx";

import { saveSpringcashTransaction } from "../service/springcashService.jsx";

//CREDIT
export const getSpringcashCredit =
  ({
    amount,
    reason = "Cashback Earned",
    status = "successful",
    originService = "unknown",
    usersDocId,
  }) =>
  (dispatch) => {
    if (amount <= 0) return;

    // wallet credit + persist
    dispatch(
      creditAndSync({
        account: ACCOUNT.SPRINGCASH,
        amount,
        reason: "springcash_credit",
      })
    );

    const transactionNo = generateTransactionNo();
    const timestamp = Date.now();
    const date = generateTransactionDate();
    const historyItem = buildHistoryItem({
      label: "springcash_reward",
      title: "Springcash Reward",
      amount,
      status,
      type: "inflow",
      icon: "springcash",
      timestamp,
      date,
      serviceKey: "springcash",
      transactionType: "springcash",
      meta: { transactionNo, reason, originService },
      originService,
      creditedAccount: "Springcash",
    });

    // add to local history immediately
    dispatch(addTransactionToHistory(historyItem));

    // persist transaction in Appwrite
    if (status.toLowerCase() === "successful" && usersDocId) {
      saveSpringcashTransaction(historyItem, usersDocId).catch((err) =>
        console.error("❌ Failed to save Springcash:", err)
      );
    }

    return { ok: true };
  };

//DEBIT

export const getSpringcashDebit =
  ({
    amount,
    reason = "Used Springcash",
    status = "successful",
    originService = "unknown",
    usersDocId,
  }) =>
  (dispatch) => {
    if (amount <= 0) return;

    // wallet debit + persist
    dispatch(
      creditAndSync({
        account: ACCOUNT.SPRINGCASH,
        amount: -amount, // subtract
        reason: "springcash_debit",
      })
    );

    const transactionNo = generateTransactionNo();
    const timestamp = Date.now();
    const date = generateTransactionDate();

    const historyItem = buildHistoryItem({
      label: "springcash_usage",
      title: `Used for ${originService}`,
      amount,
      status,
      type: "outflow",
      icon: "springcash",
      timestamp,
      date,
      serviceKey: "springcash",
      transactionType: "springcash",
      meta: { transactionNo, reason, originService },
      originService,
      creditedAccount: "Springcash",
    });

    // add locally
    dispatch(addTransactionToHistory(historyItem));

    // save to Appwrite
    if (status.toLowerCase() === "successful" && usersDocId) {
      saveSpringcashTransaction(historyItem, usersDocId).catch((err) =>
        console.error("❌ Failed to save Springcash Debit:", err)
      );
    }

    return { ok: true };
  };
