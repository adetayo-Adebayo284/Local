// screens/springasset/redux/dailyRewardActions.jsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateTransactionNo } from "../../../../screens/transactions/utils/TransactionHistoryUtils.jsx";
import { creditSpringcashDelayed } from "../../../../screens/springasset/redux/SpringcashSlice.jsx";

const STORAGE_PREFIX = "daily_rewards_claim_";
const formatISODateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const claimDailyReward =
  ({ amount = 1.0, usersDocId } = {}) =>
  async (dispatch, getState) => {
    try {
      if (!usersDocId) {
        console.warn("claimDailyReward called without usersDocId");
        return { ok: false, error: "missing_usersDocId" };
      }

      const todayKey = formatISODateKey(new Date());
      // user-scoped storage key (must match your hook)
      const storageKey = `${STORAGE_PREFIX}${usersDocId}_${todayKey}`;

      // client guard: if already claimed locally, skip
      const already = (await AsyncStorage.getItem(storageKey)) === "1";
      if (already) return { ok: true, skipped: true };

      // canonical txn id
      const transactionNo = generateTransactionNo();

      // dispatch the same flow used by Airtime
      const res = await dispatch(
        creditSpringcashDelayed({
          amount,
          transactionNo,
          usersDocId,
          originService: "daily_checkin",
          originTransactionNo: null,
          delay: 0, // immediate
        })
      );

      // normalize createAsyncThunk return shape
      const payload = res && (res.payload || res);
      if (payload && (payload.ok || payload.skipped)) {
        // mark local guard so UI disables double-claim
        await AsyncStorage.setItem(storageKey, "1");
        return { ok: true, transactionNo, skipped: !!payload.skipped };
      }

      return { ok: false, error: "credit_failed" };
    } catch (err) {
      return { ok: false, error: err?.message || "NETWORK_ERROR" };
    }
  };
