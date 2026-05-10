import { fetchUserAirtimeTransactions } from "../../home/homeservice/airtime/service/airtimeService";
import { fetchUserMobileDataTransactions } from "../../home/homeservice/mobile_data/services/mobileDataService";
import { setTransactionHistory } from "../../../Redux/utils/TransactionSlice";
import {
  normalizeAirtimeTxn,
  normalizeMobileDataTxn,
} from "../../transactions/fetch/util/HistoryUtils";

export const fetchUserSpringAssets =
  (usersDocId) => async (dispatch, getState) => {
    try {
      // Fetch airtime & mobile data
      const airtimeTxns =
        (await fetchUserAirtimeTransactions(usersDocId)) || [];
      const mobileDataTxns =
        (await fetchUserMobileDataTransactions(usersDocId)) || [];

      // Normalize both sets
      const normalizedAirtime = airtimeTxns.map(normalizeAirtimeTxn);
      const normalizedMobileData = mobileDataTxns.map(normalizeMobileDataTxn);

      // Merge & sort newest first
      const allTxns = [...normalizedAirtime, ...normalizedMobileData]
        .filter(Boolean)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      //  get current wallet balance from state
      const state = typeof getState === "function" ? getState() : {};
      let runningBalance = Number(state?.wallet?.walletBalance ?? 0);

      //  calculate balanceAfter for each txn
      const withBalance = allTxns.map((txn) => {
        const amount = Number(txn?.amount || 0);
        const type = (txn?.type || "").toLowerCase();
        const balanceAfter = Number(runningBalance.toFixed(2));

        // adjust runningBalance for non-springcash txns
        if (txn?.source !== "springcash") {
          if (type === "inflow") {
            runningBalance = runningBalance - amount;
          } else {
            runningBalance = runningBalance + amount;
          }
        }

        return { ...txn, balanceAfter };
      });

      dispatch(setTransactionHistory(withBalance));
      return { success: true };
    } catch (err) {
      return { success: false, error: err?.message || "NETWORK ERROR" };
    }
  };
