import React, { useState } from "react";
import {
  View,
  Text,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import ThemedText from "../themedui/ThemedText";
import { Colors } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";

const AmountBx = ({
  options = [],
  onOptionPress,
  disabled = false,
  opacityWhenDisabled = 0.4,
  onDisabledPress,
  cshbk = false,
}) => {
  const theme = useThemeColors();
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handlePress = (item, index) => {
    if (disabled) {
      onDisabledPress?.(item);
    } else {
      setSelectedIndex(index);
      onOptionPress?.(item);
    }
  };

  return (
    <View style={styles.grid}>
      {options.map((item, index) => {
        const isSelected = selectedIndex === index;
        return (
          <TouchableOpacity
            key={index}
            activeOpacity={0.6}
            style={[
              styles.box,
              {
                backgroundColor: theme.bgPrimary,
                opacity: disabled ? opacityWhenDisabled : 1,
                borderColor: isSelected ? theme.constColor : "transparent",
              },
            ]}
            onPress={() => handlePress(item, index)}
          >
            {/* Top section (changes color when selected) */}
            <View style={styles.amountWrapper}>
              <ThemedText
                style={[
                  styles.naira,
                  { color: isSelected ? theme.constColor : theme.text },
                ]}
              >
                ₦
              </ThemedText>
              <ThemedText
                style={[
                  styles.amount,
                  { color: isSelected ? theme.constColor : theme.text },
                ]}
              >
                {item.amount}
              </ThemedText>
            </View>

            <View style={styles.cardBottom}>
              <Text
                style={styles.cashback}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {cshbk
                  ? `₦ ${item.springcash ?? 0} springcash`
                  : `Pay ₦${item.amount}`}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  box: {
    width: "30%",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    paddingVertical: spacing.pV11 || 11,
    alignItems: "center",
    marginBottom: spacing.pV10,
    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },
  amountWrapper: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    marginBottom: spacing.pV4,
  },
  naira: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins semi-Bold",
    marginRight: spacing.pH3 || 3,
  },
  amount: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Medium",
  },
  cardBottom: {
    paddingVertical: spacing.pV4,
    paddingHorizontal: spacing.pH6,
  },
  cashback: {
    fontSize: 8,
    textAlign: "center",
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
  },
});

export default AmountBx;
