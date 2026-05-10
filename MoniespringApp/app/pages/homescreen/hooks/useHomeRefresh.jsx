
import { useState, useRef, useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";

/**
 * useHomeRefresh
 * - balanceRef: ref with .refreshBalance() (optional)
 * - usersDocId: current user doc id
 * - fetchTransactionsThunk: thunk function (accepts usersDocId) to dispatch
 * - options: { intervalMs, minFocusIntervalMs }
 */
export const useHomeRefresh = (
  { balanceRef, usersDocId, fetchTransactionsThunk },
  options = {}
) => {
  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);

  const lastRefreshRef = useRef(0);

  const {
    intervalMs = 60000, // default 60s interval while focused
    minFocusIntervalMs = 10000, // min gap between auto refreshes
    manualMinGapMs = 1000, // protect against very fast repeated manual calls
  } = options;

  const doRefresh = useCallback(
    async (showToast = false) => {
      const now = Date.now();
      // protect manual calls too often (hammering)
      if (
        showToast === false &&
        now - lastRefreshRef.current < manualMinGapMs
      ) {
        return;
      }

      setRefreshing(true);
      try {
        const minTime = new Promise((r) => setTimeout(r, 200));
        const refreshPromise = balanceRef?.current?.refreshBalance?.();

        // transactions fetch (if provided)
        const txnPromise = (async () => {
          if (!usersDocId || !fetchTransactionsThunk) {
            return null;
          }
          return await dispatch(fetchTransactionsThunk(usersDocId));
        })();

        await Promise.all([minTime, refreshPromise, txnPromise]);
        lastRefreshRef.current = Date.now();
      } catch (err) {
        console.error("useHomeRefresh: refresh error", err);
      } finally {
        // small delay so spinner doesn't flicker
        setTimeout(() => {
          setRefreshing(false);
          if (showToast) {
            Toast.show({
              type: "customToast",
              text1: "Refresh complete",
              visibilityTime: 1200,
            });
          }
        }, 300);
      }
    },
    [balanceRef, usersDocId, dispatch, fetchTransactionsThunk, manualMinGapMs]
  );

  // Focus-triggered single refresh (debounced by minFocusIntervalMs)
  useFocusEffect(
    useCallback(() => {
      if (Date.now() - lastRefreshRef.current > minFocusIntervalMs) {
        doRefresh(false);
      }
      // no cleanup needed
    }, [doRefresh, minFocusIntervalMs])
  );

  // Interval refresh only while screen is focused (stopped on blur)
  useFocusEffect(
    useCallback(() => {
      if (!intervalMs) return; // disabled if 0/null
      const interval = setInterval(() => {
        if (Date.now() - lastRefreshRef.current > minFocusIntervalMs) {
          doRefresh(false);
        }
      }, intervalMs);
      return () => clearInterval(interval);
    }, [doRefresh, intervalMs, minFocusIntervalMs])
  );

  return { refreshing, onRefresh: doRefresh };
};

export default useHomeRefresh;
