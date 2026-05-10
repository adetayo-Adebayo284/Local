// SpringcashTransactionItem.jsx
import React from "react";
import { View, Text, Pressable } from "react-native";

import styles from "../styles/SpringHisStyle";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedGray from "../../../components/themedui/ThemedGray";
import ThemedText from "../../../components/themedui/ThemedText";
import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";

const SpringcashSectionHeader = ({
  title,
  inflowTotal,
  outflowTotal,
  filter,
}) => {
  return (
    <ThemedView style={styles.sectionHeaderRow}>
      <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
      <View style={styles.sectionStats}>
        {(filter === "All" || filter === "Inflows") && (
          <ThemedGray style={styles.inflowText}>
            Inflows: ₦{AmountFormat(inflowTotal)}
          </ThemedGray>
        )}
        {(filter === "All" || filter === "Outflows") && (
          <ThemedGray style={styles.outflowText}>
            Outflows: ₦{AmountFormat(outflowTotal)}
          </ThemedGray>
        )}
      </View>
    </ThemedView>
  );
};

export default SpringcashSectionHeader;
