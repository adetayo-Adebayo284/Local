import React, { useRef } from "react";
import { View } from "react-native";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import CustomSwitch from "../../switch/CustomSwitch";
import * as Haptics from "expo-haptics";
import FontSizes from "../../../constants/FontSize";
import { useThemeColors } from "../../../context/useThemeColors";
import { AmountFormat } from "../../amountbox/utils/PhoneUtils";
import { spacing } from "../../../utils/responsive/Spacing";

const SpringCashToggle = ({
  availableSpringCash,
  usespringCash,
  setUseSpringCash,
  springcashToDeduct,
}) => {
  if (!availableSpringCash || Number(availableSpringCash) <= 0) return null;

  const theme = useThemeColors();

  const handleToggle = (val) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setUseSpringCash(val);
  };

  return (
    <View style={[styles.springcash, { backgroundColor: theme.tint }]}>
      {/* Left side */}
      <ThemedGray style={styles.springcashText}>
        Springcash:
        <ThemedGray> (₦{AmountFormat(availableSpringCash)})</ThemedGray>
      </ThemedGray>

      {/* Right side: deduction + switch */}
      <View style={styles.rightRow}>
        {springcashToDeduct > 0 && (
          <ThemedText style={styles.deductText}>
            - ₦{AmountFormat(springcashToDeduct)}
          </ThemedText>
        )}

        <CustomSwitch value={usespringCash} onValueChange={handleToggle} />
      </View>
    </View>
  );
};

const styles = {
  springcash: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.pH10,
    borderRadius: 10,
  },
  springcashText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  rightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  deductText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
    marginRight: 4,
  },
};

export default SpringCashToggle;
