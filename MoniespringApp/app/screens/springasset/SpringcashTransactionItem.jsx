import React, { memo } from "react";
import { View, Text, Pressable } from "react-native";
import ThemedGray from "../../components/themedui/ThemedGray";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedDivider from "../../components/themedui/ThemedDivider";
import { useThemeColors } from "../../context/useThemeColors";
import {
  getTransactionSign,
  getTransactionAmountColor,
  formatTransactionTitle,
} from "../transactions/utils/TransactionHistoryUtils";
import {
  canNavigate,
  unlockNavigation,
} from "../../utils/navigation/navigationLock";

import { transactionMapIcons } from "../transactions/icons/TransactionIc";
import { AmountFormat } from "../../components/amountbox/utils/PhoneUtils";

import styles from "./styles/SpringHisStyle";
import { useNavigation } from "@react-navigation/native";

const SpringcashTransactionItem = ({
  item,
  index,
  section,
  visible,
  filteredSections = [],
}) => {
  // --- CALL HOOKS AT THE TOP (unconditionally)
  const theme = useThemeColors();
  const navigation = useNavigation();

  // --- safe guards / derived values
  const isEarning = item?.type === "inflow";
  const isLastInSection = index === section?.data?.length - 1;
  const lastSectionTitle =
    filteredSections && filteredSections.length > 0
      ? filteredSections[filteredSections.length - 1].title
      : null;
  const isLastSection = section?.title && section.title === lastSectionTitle;

  // Early return is fine as long as hooks above have already been called
  if (index > visible - 1) return null;

  // --- rest of logic (safe to run)
  const sign = getTransactionSign(item);
  const amountColor = getTransactionAmountColor(item, theme);

  const numericAmount =
    parseFloat(String(item?.amount ?? 0).replace(/[^\d.-]/g, "")) || 0.0;

  const handlePress = () => {
    if (!canNavigate()) return;

    navigation.navigate("TransactionDetailsScrn", { transaction: item });
    setTimeout(() => {
      unlockNavigation();
    }, 300);
  };

  const label = formatTransactionTitle(item, { springcashOnly: true });

  return (
    <View>
      <Pressable
        onPress={handlePress}
        android_ripple={{ color: theme.ripple, borderless: false }}
        style={styles.itemContainer}
      >
        {/* Left side */}
        <View style={styles.itemLeft}>
          <View style={styles.iconWrapper}>
            {item?.icon && transactionMapIcons[item.icon]
              ? React.createElement(transactionMapIcons[item.icon])
              : null}
          </View>

          <View style={styles.transactionDetails}>
            <ThemedText
              style={styles.itemTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {label}
            </ThemedText>
            <ThemedGray style={styles.itemDate}>{item?.date}</ThemedGray>
          </View>
        </View>

        {/* Right side */}
        <View style={styles.itemRight}>
          <Text style={[styles.itemAmount, { color: amountColor }]}>
            {sign}₦{numericAmount.toFixed(2)}
          </Text>

          {/* optional balance after */}
          <ThemedGray style={styles.itemBalance}>
            Balance after: ₦{AmountFormat(item?.balanceAfter)}
          </ThemedGray>
        </View>
      </Pressable>

      {/* Divider or END */}
      {isLastInSection && isLastSection ? (
        <ThemedGray style={styles.endText}>- END -</ThemedGray>
      ) : (
        !isLastInSection && (
          <ThemedDivider
            width={"100%"}
            style={[styles.dividers, { backgroundColor: theme.bgPrimary }]}
          />
        )
      )}
    </View>
  );
};

export default memo(SpringcashTransactionItem);
