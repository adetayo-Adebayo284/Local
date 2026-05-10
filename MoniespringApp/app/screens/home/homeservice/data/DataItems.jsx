import React from "react";
import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SIDE_PADDING = 16;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - SIDE_PADDING * 2 - CARD_GAP * 2) / 3;

const dataPlans = [
  {
    day: "1 Day",
    volume: "1",
    size: "GB",
    price: "₦ 100",
    cashback: "₦2 Cashback",
    label: "Info",
  },
  {
    day: "1 Day",
    volume: "2",
    size: "GB",
    price: "₦ 200",
    cashback: "₦3 Cashback",
    label: "Info",
  },
  {
    day: "1 Day",
    volume: "3",
    size: "GB",
    price: "₦ 300",
    cashback: "₦4 Cashback",
    label: "Facebook",
  },
  {
    day: "1 Day",
    volume: "4",
    size: "GB",
    price: "₦ 400",
    cashback: "₦5 Cashback",
    label: "Instagram",
  },
];

export default function DataItems() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.cardContainer}>
        {dataPlans.map((plan, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.day}>{plan.day}</Text>
              <View style={styles.volumeWrap}>
                <Text style={styles.volume}>{plan.volume}</Text>
                <Text style={styles.size}>{plan.size}</Text>
              </View>
              <Text style={styles.amount}>{plan.price}</Text>
              <Text style={styles.cashback}>{plan.cashback}</Text>
            </View>
            <View style={styles.cardBottom}>
              <Text style={styles.infoText}>{plan.label}</Text>
              <MaterialIcons name="info-outline" size={12} color="#333" />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 40,
    backgroundColor: "#f7f7f7",
  },
  cardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CARD_GAP,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    width: CARD_WIDTH,
    height: 140,
    marginBottom: CARD_GAP,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
    paddingTop: 12,
    paddingHorizontal: 12,
    position: "relative",
  },
  cardContent: {
    alignItems: "center",
  },
  day: {
    fontSize: 14,
    fontWeight: "400",
    color: "#333",
    textTransform: "capitalize",
  },
  volumeWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 8,
  },
  volume: {
    fontSize: 18,
    fontWeight: "500",
  },
  size: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    marginLeft: 2,
  },
  amount: {
    fontSize: 12,
    fontWeight: "400",
    marginTop: 5,
  },
  cashback: {
    fontSize: 12,
    color: "#333",
    marginTop: 10,
    fontWeight: "500",
  },
  cardBottom: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgb(170, 208, 232)",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  infoText: {
    fontSize: 11,
    color: "#333",
  },
});
