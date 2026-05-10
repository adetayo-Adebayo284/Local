// recentTransfer.jsx (updated)
import React, { useEffect, useState, useContext } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import ThemedView from "../../../components/themedui/ThemedView";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";
import { useThemeColors } from "../../../context/useThemeColors";
import { useUser } from "../../../context/user/usercontext/UserContext";
import { Colors } from "../../../constants/Colors";

import { formatDateParts } from "../../../screens/transactions/utils/TransactionHistoryUtils";

import {
  transactionStatusColors,
  getTransactionSign,
  getTransactionAmountColor,
} from "../../../screens/transactions/utils/TransactionHistoryUtils";

import { transactionMapIcons } from "../../../screens/transactions/icons/TransactionIc";
import { selectHistorySections } from "../../../Redux/utils/TransactionSlice";

import { NetworkContext } from "../../../context/network/NetworkProvider";

export default function RecentTranfer() {
  const theme = useThemeColors();
  const navigation = useNavigation();
  const { isLoggedIn } = useUser();
  const { isConnected } = useContext(NetworkContext);

  const sections = useSelector(selectHistorySections);

  const allItems =
    Array.isArray(sections) && sections.length
      ? sections.flatMap((s) => (Array.isArray(s.data) ? s.data : []))
      : [];

  const [showContainer, setShowContainer] = useState(false);

  // Update visibility whenever login state, items or network change
  useEffect(() => {
    setShowContainer(
      Boolean(
        isLoggedIn &&
          isConnected &&
          Array.isArray(allItems) &&
          allItems.length > 0
      )
    );
  }, [isLoggedIn, isConnected, allItems.length]);

  const tsNum = (t) => {
    if (t == null) return 0;
    if (typeof t === "number") return t;
    if (/^\d+$/.test(String(t))) return Number(t);
    const d = new Date(t);
    return isNaN(d.getTime()) ? 0 : d.getTime();
  };

  const sorted = allItems
    .slice()
    .sort((a, b) => tsNum(b.timestamp) - tsNum(a.timestamp));
  const latestTwo = sorted.slice(0, 2);

  const formatAmountWithSign = (item) => {
    const sign = getTransactionSign(item) || "";
    const raw = item?.amount ?? 0;
    const numeric = Number(String(raw).replace(/[^0-9.-]+/g, "")) || 0;
    const formatted = numeric.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${sign}₦${formatted}`;
  };

  const getStatusStyle = (status) => {
    const key = String(status || "").toLowerCase();
    return (
      transactionStatusColors[key] || { text: theme.text, bg: "transparent" }
    );
  };

  if (!showContainer) return null;

  return (
    <View style={[styles.contwrap, { backgroundColor: theme.bgSecondary }]}>
      {latestTwo.map((item, idx) => {
        const key = item?.id || `${tsNum(item?.timestamp)}-${idx}`;

        return (
          <Pressable
            key={key}
            onPress={() => {
              navigation.navigate("TransactionDetailsScrn", {
                transaction: item,
              });
            }}
            android_ripple={{
              color: theme.ripple,
              borderless: false,
              radius: 300,
            }}
            style={[
              {
                backgroundColor: theme.bgSecondary,
              },
            ]}
          >
            <View style={styles.container}>
              <View style={styles.item}>
                <View style={styles.left}>
                  <View style={styles.iconWrapper}>
                    {item.icon && transactionMapIcons[item.icon]
                      ? React.createElement(transactionMapIcons[item.icon])
                      : null}
                  </View>

                  <View>
                    <ThemedText style={styles.title}>
                      {item.title || "Untitled"}
                    </ThemedText>
                    <ThemedGray style={styles.timestamp}>
                      {(() => {
                        const { date, time } = formatDateParts(
                          item.timestamp || item.date
                        );
                        return `${date}, ${time}`;
                      })()}
                    </ThemedGray>
                  </View>
                </View>

                <View style={styles.right}>
                  <ThemedText
                    style={[
                      styles.amount,
                      { color: getTransactionAmountColor(item, theme) },
                    ]}
                  >
                    {formatAmountWithSign(item)}
                  </ThemedText>

                  <ThemedView
                    style={[
                      styles.statusChip,
                      { backgroundColor: getStatusStyle(item.status).bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusStyle(item.status).text },
                      ]}
                    >
                      {String(item.status || "unknown").replace(/^\w/, (c) =>
                        c.toUpperCase()
                      )}
                    </Text>
                  </ThemedView>
                </View>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 10,
    padding: spacing.pH10,
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contwrap: {
    borderRadius: 10,
    overflow: "hidden",
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.pH10,
  },
  iconWrapper: {
    width: 35,
    height: 35,
    borderRadius: 22.5,
    backgroundColor: Colors.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  timestamp: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    marginTop: 2,
  },
  right: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  statusChip: {
    borderRadius: 5,
    paddingHorizontal: 8,
    marginTop: 4,
  },
  statusText: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
});
