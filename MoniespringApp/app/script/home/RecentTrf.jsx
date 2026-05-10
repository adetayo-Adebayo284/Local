import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedGray from "../../components/themedui/ThemedGray";
import ThemedView from "../../components/themedui/ThemedView";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";
import { useThemeColors } from "../../context/useThemeColors";
import { Colors } from "../../constants/Colors";

const TRANSACTIONS = [
  {
    id: "1",
    title: "Bonus from Data Purchase",
    timestamp: "May 6th, 21:16:40",
    amount: "+₦10.00",
    status: "Successful",
    icon: "gift-outline",
    isCredit: true,
  },
  {
    id: "2",
    title: "Mobile Data",
    timestamp: "May 6th, 21:16:33",
    amount: "+₦500.00",
    status: "Successful",
    icon: "sim",
    isCredit: false,
  },
];

export default function RecentTranfer() {
  const theme = useThemeColors();

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "pending":
        return Colors.pending;
      case "failed":
        return Colors.warning;
      case "successful":
        return Colors.sucess;
      default:
        return theme.text;
    }
  };

  const getAmountColor = (amount) => {
    return amount.trim().startsWith("+") ? Colors.sucess : theme.text;
  };

  return (
    <ThemedCard style={styles.container}>
      <Pressable style={styles.viewAll}>
        <ThemedText style={styles.viewAllText}>See all</ThemedText>
        <MaterialCommunityIcons
          name="arrow-right"
          size={14}
          color={theme.text}
        />
      </Pressable>

      <View style={{ paddingTop: 12 }}>
        {TRANSACTIONS.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => {
              console.log("Transaction Clicked:");
              console.log("Type:", item.title);
              console.log("Date:", item.timestamp);
              console.log("Amount:", item.amount);
              console.log("Status:", item.status);
            }}
            activeOpacity={0.5}
          >
            <ThemedCard style={styles.item}>
              <View style={styles.left}>
                <View style={styles.iconWrapper}>
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={16}
                    color={theme.constColor}
                  />
                </View>
                <View>
                  <ThemedText style={styles.title}>{item.title}</ThemedText>
                  <ThemedGray style={styles.timestamp}>
                    {item.timestamp}
                  </ThemedGray>
                </View>
              </View>
              <View style={styles.right}>
                <ThemedText
                  style={[
                    styles.amount,
                    { color: getAmountColor(item.amount) },
                  ]}
                >
                  {item.amount}
                </ThemedText>
                <ThemedView style={styles.statusChip}>
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(item.status) },
                    ]}
                  >
                    {item.status}
                  </Text>
                </ThemedView>
              </View>
            </ThemedCard>
          </TouchableOpacity>
        ))}
      </View>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 10,
    padding: spacing.pH10,
  },
  viewAll: {
    position: "absolute",
    top: 10,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewAllText: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: spacing.pV12,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrapper: {
    width: 30,
    height: 30,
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
    fontFamily: "Poppins-Regulasr",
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
