// components/DailyRewards/useDailyRewards.js
import { useState, useEffect, useMemo, useCallback } from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useDispatch, useSelector } from "react-redux";
import { getSpringcashCredit } from "../../../../screens/springasset/payment/SpringcashPayment";
import { useUser } from "../../../../context/user/usercontext/UserContext.jsx";

/** Config & helpers */
export const DAYS_CONFIG = [
  { id: "1", label: "Mon" },
  { id: "2", label: "Tue" },
  { id: "3", label: "Wed" },
  { id: "4", label: "Thu" },
  { id: "5", label: "Fri" },
  { id: "6", label: "Sat" },
  { id: "7", label: "Sun" },
];

const STORAGE_PREFIX = "daily_rewards_claim_";

const formatISODateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// ------------------ replace buildDaysConfig ------------------
const buildDaysConfig = (todayIndex, claimedIndices = {}) => {
  return DAYS_CONFIG.map((d, idx) => {
    let status = "upcoming";
    if (idx === 0) status = "missed";
    if (idx < todayIndex) status = "missed";
    else if (idx === todayIndex) status = "available";

    if (claimedIndices[idx]) status = "claimed";
    return { ...d, status };
  });
};

/**
 * Hook: useDailyRewards
 *
 * claimOne returns { ok: boolean, skipped?: boolean, error?: string }
 */
export default function useDailyRewards() {
  const dispatch = useDispatch();
  const { user } = useUser();

  // Keep these selectors for normal UI usage (no debug logging)
  const wallet = useSelector((s) => s.wallet || {});
  const transactionHistory = useSelector(
    (s) => s.transaction?.transactionHistory || []
  );

  const usersDocId = (user && (user.usersDocId || user.$id || user.id)) || null;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [claimLoading, setClaimLoading] = useState(false);
  const [isTodayClaimed, setIsTodayClaimed] = useState(false);

  const jsDay = new Date().getDay();
  const todayIndex = (jsDay + 6) % 7;
  const todayKey = formatISODateKey(new Date());
  const storageKey = `${STORAGE_PREFIX}${usersDocId ?? "anon"}_${todayKey}`;

  // ------------------ replace the useEffect(...) loader ------------------
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const now = new Date();
        const jsDay = now.getDay(); // 0..6 (Sun..Sat)
        const todayIndexLocal = (jsDay + 6) % 7; // 0..6 mapping Mon..Sun

        // compute Monday of this week at local midnight
        const monday = new Date(now);
        monday.setHours(0, 0, 0, 0);
        monday.setDate(now.getDate() - todayIndexLocal);

        // build dateKeys and storageKeys for Mon..Sun
        const dateKeys = [];
        const storageKeys = [];
        for (let idx = 0; idx < DAYS_CONFIG.length; idx++) {
          const d = new Date(monday);
          d.setDate(monday.getDate() + idx);
          const dateKey = formatISODateKey(d); // YYYY-MM-DD
          dateKeys.push(dateKey);
          storageKeys.push(
            `${STORAGE_PREFIX}${usersDocId ?? "anon"}_${dateKey}`
          );
        }

        // fetch them all at once
        const pairs = await AsyncStorage.multiGet(storageKeys);
        // map which indices are claimed (value === "1")
        const claimedIndices = {};
        pairs.forEach(([k, v], i) => {
          if (v === "1") claimedIndices[i] = true;
        });

        if (!mounted) return;

        const built = buildDaysConfig(todayIndexLocal, claimedIndices);
        setItems(built);

        // set isTodayClaimed based on today's entry
        const todayRaw = pairs[todayIndexLocal]
          ? pairs[todayIndexLocal][1]
          : null;
        setIsTodayClaimed(todayRaw === "1");
      } catch (err) {
        // fallback: preserve existing behavior if anything fails
        const built = buildDaysConfig(todayIndex, {});
        setItems(built);
        setIsTodayClaimed(false);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [usersDocId]); // reload when user changes

  const points = useMemo(
    () => items.filter((it) => it.status === "claimed").length,
    [items]
  );

  // allow manual clearing for testing; do NOT auto-run in prod
  const clearTodayClaim = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(storageKey);
      setIsTodayClaimed(false);
      setItems(buildDaysConfig(todayIndex, {}, ""));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || err };
    }
  }, [storageKey, todayIndex]);

  /**
   * claimOne
   * - uses the same getSpringcashCredit used by Airtime
   * - returns an object so callers can test programmatically
   */
  const claimOne = async ({
    amount = 1.0,
    refreshServerHistory = false,
  } = {}) => {
    if (!items || items.length === 0) {
      Alert.alert("Please wait");
      return { ok: false, error: "no_items" };
    }
    const todayItem = items[todayIndex];
    if (!todayItem) {
      Alert.alert("No item for today");
      return { ok: false, error: "no_item_for_today" };
    }
    if (todayItem.status === "claimed") {
      setIsTodayClaimed(true);
      Alert.alert("Item has been claimed already");
      return { ok: true, skipped: true };
    }
    if (todayItem.status !== "available") {
      Alert.alert(
        "Not available",
        `${todayItem.label} is not available to claim today.`
      );
      return { ok: false, error: "not_available" };
    }

    if (!usersDocId) {
      Alert.alert("Please login to claim rewards");
      return { ok: false, error: "missing_user" };
    }

    setClaimLoading(true);
    try {
      // keep the UX delay you had originally
      await new Promise((res) => setTimeout(res, 900));

      // optimistic: mark locally to prevent double-tap
      await AsyncStorage.setItem(storageKey, "1");

      // dispatch the same credit used by Airtime
      const res = await dispatch(
        getSpringcashCredit({
          amount,
          reason: "daily_checkin",
          status: "successful",
          originService: "daily_checkin",
          usersDocId,
        })
      );

      // normalize common shapes
      const ok =
        res === undefined ||
        (res && (res.ok === true || (res.payload && res.payload.ok)));
      const skipped =
        res && (res.skipped === true || (res.payload && res.payload.skipped));

      if (ok || skipped) {
        // mark UI
        setItems((prev) =>
          prev.map((it, idx) =>
            idx === todayIndex ? { ...it, status: "claimed" } : it
          )
        );
        setIsTodayClaimed(true);
        Alert.alert(skipped ? "Already claimed" : "Claimed successfully!");

        // optionally refresh authoritative server history if your history UI depends on server fetch
        if (refreshServerHistory) {
          try {
            // lazy import to avoid circulars — adjust path if necessary
            const { fetchUserSpringcashHistory } = await import(
              "../../../../screens/springasset/redux/spriingcashHistoryThunk.jsx"
            );
            if (typeof fetchUserSpringcashHistory === "function") {
              dispatch(fetchUserSpringcashHistory(usersDocId));
            }
          } catch (err) {
            // ignore refresh failures (non-fatal)
          }
        }

        return { ok: true, skipped: !!skipped };
      }

      // failure => rollback AsyncStorage guard
      await AsyncStorage.removeItem(storageKey);
      Alert.alert("Claim failed", res?.error || "Try again");
      return { ok: false, error: res?.error || "credit_failed" };
    } catch (err) {
      try {
        await AsyncStorage.removeItem(storageKey);
      } catch {}
      Alert.alert("Claim failed", "Try again");
      return { ok: false, error: err?.message || "unexpected_error" };
    } finally {
      setClaimLoading(false);
    }
  };

  return {
    items,
    loading,
    claimLoading,
    isTodayClaimed,
    points,
    claimOne,
    todayIndex,
    storageKey,
    clearTodayClaim,
  };
}
