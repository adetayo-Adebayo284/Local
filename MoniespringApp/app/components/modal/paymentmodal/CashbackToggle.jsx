import React, { useEffect, useRef } from "react";
import { View } from "react-native";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import CustomSwitch from "../../switch/CustomSwitch";
import * as Haptics from "expo-haptics";
import FontSizes from "../../../constants/FontSize";

const CashbackToggle = ({
  availableCashback,
  purchaseAmount,
  usecashback,
  setUsecashback,
  setFinalAmount,
  setLoading,
  theme,
}) => {
  const prevValue = useRef(usecashback);

  useEffect(() => {
    if (prevValue.current !== usecashback) {
      setLoading(true);
      if (usecashback) {
        setFinalAmount(purchaseAmount - availableCashback);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        setFinalAmount(purchaseAmount);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      const timeout = setTimeout(() => {
        setLoading(false);
      }, 400);

      prevValue.current = usecashback;
      return () => clearTimeout(timeout);
    }
  }, [usecashback]);

  const handleToggle = (val) => {
    setUsecashback(val);
  };

  if (availableCashback <= 0) return null;

  return (
    <View style={[styles.cashback, { backgroundColor: theme.tint }]}>
      <ThemedText style={styles.cashbackText}>
        Available Cashback:
        <ThemedGray> (₦{availableCashback})</ThemedGray>
      </ThemedText>
      <CustomSwitch value={usecashback} onValueChange={handleToggle} />
    </View>
  );
};

export default CashbackToggle;

const styles = {
  cashback: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderRadius: 8,
  },
  cashbackText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
};
