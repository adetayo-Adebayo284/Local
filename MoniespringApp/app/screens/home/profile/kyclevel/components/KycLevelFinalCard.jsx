import React from "react";
import { View, Text, StyleSheet } from "react-native";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import ThemedView from "../../../../../components/themedui/ThemedView";
import ThemedText from "../../../../../components/themedui/ThemedText";
import { useThemeColors } from "../../../../../context/useThemeColors";
import AmountHeader from "../../../../../components/amountbox/AmountHeader";
import FontSizes from "../../../../../constants/FontSize";
import Spacer from "../../../../../components/themedui/Spacer";
import { spacing } from "../../../../../utils/responsive/Spacing";
import { Colors } from "../../../../../constants/Colors";

const tiers = [
  { id: "1", tier: "Tier 1", dailyLimit: "₦50,000", maxBalance: "₦300,000" },
  { id: "2", tier: "Tier 2", dailyLimit: "₦100,000", maxBalance: "₦500,000" },
  { id: "3", tier: "Tier 3", dailyLimit: "Unlimited", maxBalance: "Unlimited" },
];

const KycLevelFinalCard = ({ activeTier = 2 }) => {
  return (
    <ThemedCard style={styles.container}>
      <Spacer height={10} />
      <AmountHeader style={styles.header} title="Account Limits" />
      <Spacer height={16} />
      <ThemedView style={styles.tableHeader}>
        <ThemedText style={[styles.cell, styles.headerText, styles.leftAlign]}>
          Tier Level
        </ThemedText>
        <ThemedText style={[styles.cell, styles.headerText]}>Daily Limit</ThemedText>
        <ThemedText style={[styles.cell, styles.headerText]}>Max Balance</ThemedText>
      </ThemedView>

      {tiers.map((item) => {
        const isActive = parseInt(item.id) === activeTier;
        return (
          <View
            key={item.id}
            style={[
              styles.tableRowContainer,
              isActive && styles.activeRowContainer,
            ]}
          >
            <View style={styles.tableRow}>
              <ThemedText style={[styles.cell, styles.leftAlign]}>{item.tier}</ThemedText>
              <ThemedText style={styles.cell}>{item.dailyLimit}</ThemedText>
              <ThemedText style={styles.cell}>{item.maxBalance}</ThemedText>
            </View>
          </View>
        );
      })}
    </ThemedCard>
  );
};

export default KycLevelFinalCard;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 10,
    borderRadius: 12,
  },
  header: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.md,
    textAlign: "left",
  },
  tableHeader: {
    flexDirection: "row",
    paddingTop: 12,
    paddingBottom: 12,
    borderRadius: 10,
    paddingHorizontal: spacing.pH10,
  },
  tableRowContainer: {
    marginVertical: 5,
    borderRadius: 10,
  },
  activeRowContainer: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.tint,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.pV12,
    paddingHorizontal: spacing.pH10,
  },
  cell: {
    flex: 1,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  leftAlign: {
    textAlign: "left",
  },
  headerText: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.sm,
  },
});
