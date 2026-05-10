import { fetchUserAirtimeTransactions } from "../../home/homeservice/airtime/service/airtimeService";
import { fetchUserMobileDataTransactions } from "../../home/homeservice/mobile_data/services/mobileDataService";
import { fetchSpringcashTransactions } from "../../springasset/service/springcashService";
import { setTransactionHistory } from "../../../Redux/utils/TransactionSlice";

import {
  normalizeAirtimeTxn,
  normalizeSpringcashTxn,
  normalizeMobileDataTxn, 
} from "./util/HistoryUtils";

export const fetchUserTransactions = (usersDocId) => async (dispatch) => {
  try {
    // parallel fetch to speed things up
    const [airtimeTxns, mobileDataTxns, springcashTxns] = await Promise.all([
      fetchUserAirtimeTransactions(usersDocId),
      fetchUserMobileDataTransactions(usersDocId),
      fetchSpringcashTransactions(usersDocId),
    ]);

    const normalizedAirtime = (airtimeTxns || []).map(normalizeAirtimeTxn);
    const normalizedMobileData = (mobileDataTxns || []).map(
      normalizeMobileDataTxn
    );
    const normalizedSpringcash = (springcashTxns || []).map(
      normalizeSpringcashTxn
    );

    // combine and sort by date (newest first)
    const allTxns = [
      ...normalizedAirtime,
      ...normalizedMobileData,
      ...normalizedSpringcash,
    ].sort((a, b) => new Date(b.date) - new Date(a.date));


    
    dispatch(setTransactionHistory(allTxns));

    return { success: true };
  } catch (err) {
    console.error("Failed to fetch transactions:", err);
    return { success: false, error: "NETWORK ERROR" };
  }
};
