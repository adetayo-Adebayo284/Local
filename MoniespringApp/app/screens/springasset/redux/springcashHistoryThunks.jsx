import { fetchSpringcashTransactions } from "../service/springcashService";

import { normalizeSpringcashTxn } from "../../transactions/fetch/util/HistoryUtils";

import { setTransactionHistory } from "../../../Redux/utils/TransactionSlice";

/**
 * Fetch Springcash txns, normalize, compute balanceAfter (newest-first),
 * and dispatch to the shared transaction reducer (setTransactionHistory).
 */
export const fetchUserSpringcashHistory =
  (usersDocId) => async (dispatch, getState) => {
    try {
      // fetch raw docs from Appwrite
      const raw = (await fetchSpringcashTransactions(usersDocId)) || [];

      // normalize each txn
      let normalized = raw
        .map((r) => normalizeSpringcashTxn(r))
        .filter(Boolean);

      // ensure sorted newest-first by timestamp
      normalized.sort(
        (a, b) =>
          Number(b.timestamp || b.$createdAt || 0) -
          Number(a.timestamp || a.$createdAt || 0)
      );

      // starting running balance: prefer springCash stored in wallet state, else walletBalance, else 0
      const state = typeof getState === "function" ? getState() : {};
      const runningStart = Number(
        state?.wallet?.springCash ?? state?.wallet?.walletBalance ?? 0
      );

      let runningBalance = Number(runningStart);

      // compute balanceAfter for each txn (newest first)
      // balanceAfter = runningBalance (state after that txn happened)
      // then 'undo' the txn to move to previous point in time:
      // if txn.type === 'inflow' => previous = runningBalance - amount
      // else (outflow) => previous = runningBalance + amount
      const withBalance = normalized.map((txn) => {
        const amount = Number(txn.amount || 0);
        const type = (txn.type || "").toLowerCase();

        const balanceAfter = Number(runningBalance.toFixed(2));

        // Undo the txn to step back in time
        if (type === "inflow") {
          runningBalance = Number((runningBalance - amount).toFixed(2));
        } else {
          runningBalance = Number((runningBalance + amount).toFixed(2));
        }

        return { ...txn, balanceAfter };
      });

      // dispatch into shared transaction reducer (this will keep grouping selectors working)
      dispatch(setTransactionHistory(withBalance));
      return { success: true };
    } catch (err) {
      /*   console.error("fetchUserSpringcashHistory error:", err); */
      return { success: false, error: err?.message || "NETWORK ERROR" };
    }
  };
