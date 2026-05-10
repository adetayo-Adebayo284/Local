import React from "react";
import { View, Text } from "react-native";
import { Colors } from "../../../../../constants/Colors";
import FontSizes from "../../../../../constants/FontSize";

// Mask phone number
export const maskRefPhone = (phone = "") => {
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 5) return digits;
  const start = digits.slice(0, 2);
  const end = digits.slice(-3);
  return `${start}${"*".repeat(Math.max(0, digits.length - 5))}${end}`;
};

export const renderStatusAmount = (item) => {
  let bgColor = Colors.bgSuc;
  let textColor = Colors.sucess;
  let text = item.amount;

  if (item.status === "pending") {
    bgColor = Colors.bgPend;
    textColor = Colors.pending2;
    text = "Pending";
  } else if (item.status === "failed") {
    bgColor = Colors.bgErr;
    textColor = Colors.failed;
    text = "Failed";
  }

  return (
    <View
      style={{
        backgroundColor: bgColor,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 5,
      }}
    >
      <Text
        style={{
          color: textColor,
          fontFamily: "Poppins-SemiBold",
          fontSize: FontSizes.xs,
        }}
      >
        {text}
      </Text>
    </View>
  );
};
