import { StyleSheet } from "react-native";
import ThemedText from "../themedui/ThemedText";
import React from "react";
import FontSizes from "../../constants/FontSize";

const AmountHeader = ({ title = "", style }) => {
  return <ThemedText style={[styles.header, style]}>{title}</ThemedText>;
};

const styles = StyleSheet.create({
  header: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default AmountHeader;
