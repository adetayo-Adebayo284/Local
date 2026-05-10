import { StyleSheet } from "react-native";
import React from "react";
import FontSizes from "../../constants/FontSize";
import ThemedText from "../themedui/ThemedText";
import ThemedGray from "../themedui/ThemedGray";

const AmountHeader = ({ title = "", style, maxWidth = "65%", tg = false }) => {
  const TextComponent = tg ? ThemedGray : ThemedText;

  return (
    <TextComponent
      style={[styles.header, { maxWidth }, style]}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {title}
    </TextComponent>
  );
};

const styles = StyleSheet.create({
  header: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default AmountHeader;
