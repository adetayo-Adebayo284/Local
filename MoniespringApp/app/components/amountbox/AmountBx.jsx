import {
  View,
  Text,
  Platform,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import ThemedText from "../themedui/ThemedText";
import { Colors } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import { spacing } from "../../utils/responsive/Spacing";
import React from "react";
import FontSizes from "../../constants/FontSize";

const AmountBx = ({ options = [] }) => {
  const theme = useThemeColors();

  return (
    <View style={styles.grid}>
      {options.map((item, index) => (
        <TouchableOpacity
          activeOpacity={Platform.OS === "ios" ? 0.6 : 0.5}
          style={[styles.box, { backgroundColor: theme.bgPrimary }]}
          key={index}
        >
          <View style={styles.amountWrapper}>
            <ThemedText style={styles.naira}>₦</ThemedText>
            <ThemedText style={styles.amount}>{item.amount}</ThemedText>
          </View>
          <Text style={styles.cashback} numberOfLines={1} ellipsizeMode="tail">
            {item.cashback}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const screenWidth = Dimensions.get("window").width;

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  box: {
    width: "32%",
    borderRadius: spacing.pH10,
    paddingVertical: screenWidth < 320 ? spacing.pV10 : spacing.pV12,
    paddingHorizontal: spacing.pH4,
    alignItems: "center",
    marginBottom: spacing.pV12,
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
    fontFamily: "Poppins-Regular",
  },
  cashback: {
    fontSize: FontSizes.xxs,
    maxWidth: "100%",
    overflow: "hidden",
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
  },
});

export default AmountBx;
