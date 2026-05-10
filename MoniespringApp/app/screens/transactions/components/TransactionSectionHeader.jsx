import React from "react";
import { View } from "react-native";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedGray from "../../../components/themedui/ThemedGray";
import { ArrowDownIc } from "../../../components/icons/globalicons/Globalicons";
import styles from "../styles/TransactionStyles";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedDivider from "../../../components/themedui/ThemedDivider";


const TransactionSectionHeader = ({
  section,
  theme,
  showHeaderAmount = true,
  showHeaderArrow = true, 
}) => {
  return (
    <ThemedCard
      style={[styles.subHeader, { borderBottomColor: theme.dividerpay }]}
    >


      <ThemedText style={styles.monthText}>
        {section.title}
        {showHeaderArrow && <ArrowDownIc color={theme.text} width={14} height={14} />}
      </ThemedText>

      {showHeaderAmount && (
        <View style={styles.amounts}>
          <ThemedText style={styles.inflow}>
            <ThemedGray>In: </ThemedGray>₦{section.inflow.toFixed(2)}
          </ThemedText>
          <ThemedText style={styles.outflow}>
            <ThemedGray>Out: </ThemedGray>₦{section.outflow.toFixed(2)}
          </ThemedText>
        </View>
      )}
    </ThemedCard>
  );
};

export default TransactionSectionHeader;
