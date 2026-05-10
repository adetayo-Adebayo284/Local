import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";
import { Colors, GlobalStyles } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";

import useWalletBalance from "../../../Redux/hooks/useWalletBalance";
import UseDoubleBackExit from "../../../hooks/UseDoubleBackExit";
import Spacer from "../../../components/themedui/Spacer";
import UserInfos from "../components/UserInfos";
import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import DailyRewards from "../components/DailyRewards";
import GiftSpringHeader from "../components/GiftSpringHeader";

const GiftScreen = () => {
  const theme = useThemeColors();
  UseDoubleBackExit();
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const refreshOffset = -20 + insets.top;
  const { loading, refreshBalance, springCash } = useWalletBalance();

  // keep last known valid springCash so we can show it while loading
  const lastKnownSpringCashRef = useRef(null);

  // update ref only when we have a non-empty, non-null value and NOT loading
  useEffect(() => {
    if (
      !loading &&
      springCash !== null &&
      springCash !== undefined &&
      springCash !== ""
    ) {
      lastKnownSpringCashRef.current = springCash;
    }
  }, [springCash, loading]);

  const availableSpringcash = useMemo(() => {
    // while loading prefer last known value (if any) instead of showing "N/A"
    if (loading) {
      if (
        lastKnownSpringCashRef.current !== null &&
        lastKnownSpringCashRef.current !== undefined &&
        lastKnownSpringCashRef.current !== ""
      ) {
        try {
          return `₦${AmountFormat(lastKnownSpringCashRef.current)}`;
        } catch {
          const numeric =
            parseFloat(
              String(lastKnownSpringCashRef.current).replace(/[^\d.-]/g, "")
            ) || 0;
          return `₦${numeric.toFixed(2)}`;
        }
      }
      // no last-known value -> show N/A while loading
      return "N/A";
    }

    if (springCash === null || springCash === undefined || springCash === "")
      return "₦0.00";
    try {
      return `₦${AmountFormat(springCash)}`;
    } catch {
      const numeric =
        parseFloat(String(springCash).replace(/[^\d.-]/g, "")) || 0;
      return `₦${numeric.toFixed(2)}`;
    }
  }, [springCash, loading]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      // optionally trigger your refreshBalance if hook exposes it:
      if (typeof refreshBalance === "function") await refreshBalance();
    } catch (error) {
      console.error("Refresh error", error);
    } finally {
      setRefreshing(false);
    }
  }, [refreshBalance]);

  return (
    <ThemedScrolled
      gradientColors={[Colors.tintLight, Colors.tintLighter, theme.bgPrimary]}
      extraBottom={60}
      gradientLocations={[0, 0.3, 1]}
      enableRefresh={true}
      refreshing={refreshing}
      onRefresh={onRefresh}
      refreshOffset={refreshOffset}
      style={GlobalStyles.allContainer}
    >
      <GiftSpringHeader springcashBal={availableSpringcash} />
      <Spacer height={10} />
      <DailyRewards />
      <Spacer height={10} />
      <UserInfos />
    </ThemedScrolled>
  );
};

export default GiftScreen;
