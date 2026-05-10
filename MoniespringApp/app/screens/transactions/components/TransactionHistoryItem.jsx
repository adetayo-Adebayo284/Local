// TransactionHistoryItem.jsx
import React from "react";
import { View, Text, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import styles from "../styles/TransactionStyles";
import {
  canNavigate,
  unlockNavigation,
} from "../../../utils/navigation/navigationLock";

import {
  transactionStatusColors,
  getTransactionSign,
  getTransactionAmountColor,
  formatTransactionTitle,
} from "../utils/TransactionHistoryUtils";
import ThemedCard from "../../../components/themedui/ThemedCard";
import { transactionMapIcons } from "../icons/TransactionIc";
import { formatDateParts } from "../utils/TransactionHistoryUtils";

import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";

const TransactionHistoryItem = ({
  item,
  theme,
  showBalanceAfter = false,
  showStatus = true,
}) => {
  const navigation = useNavigation();
  const sign = getTransactionSign(item);
  const amountColor = getTransactionAmountColor(item, theme);
  const statusKey = (item?.status || "").toLowerCase();

  const handlePress = () => {
    if (!canNavigate()) return;

    navigation.navigate("TransactionDetailsScrn", { transaction: item });
    setTimeout(() => {
      unlockNavigation();
    }, 300);
  };

  return (
    <Pressable
      onPress={handlePress}
      android_ripple={{ color: theme.ripple, borderless: false }}
    >
      <View style={styles.transactionItem}>
        <View style={styles.transactionLeft}>
          <View style={styles.iconWrapper}>
            {item.icon && transactionMapIcons[item.icon]
              ? React.createElement(transactionMapIcons[item.icon])
              : null}
          </View>

          <View style={styles.transactionDetails}>
            <ThemedText
              style={styles.transactionTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {formatTransactionTitle(item)}
            </ThemedText>

            <ThemedGray style={styles.transactionDate}>
              {(() => {
                const { date, time } = formatDateParts(
                  item.timestamp || item.date
                );
                return `${date}, ${time}`;
              })()}
            </ThemedGray>
          </View>
        </View>

        <View style={styles.transactionRight}>
          <ThemedText style={[styles.amount, { color: amountColor }]}>
            {sign}₦{parseFloat(item.amount || 0).toFixed(2)}
          </ThemedText>

          {showBalanceAfter && item?.balanceAfter !== undefined && (
            <ThemedGray style={styles.transactionDate}>
              Balance after: ₦{AmountFormat(item.balanceAfter)}
            </ThemedGray>
          )}

          {showStatus && (
            <Text
              style={[
                styles.status,
                {
                  color: transactionStatusColors[statusKey]?.text,
                  backgroundColor: transactionStatusColors[statusKey]?.bg,
                },
              ]}
            >
              {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
};

export default React.memo(TransactionHistoryItem);
