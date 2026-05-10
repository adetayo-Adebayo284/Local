import React from "react";
import { Text, StyleSheet } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import FontSizes from "../../constants/FontSize";

const PassLabel = ({ label, themedText = "themedText" }) => {
  const theme = useThemeColors();

  const getTextColor = () => {
    switch (themedText) {
      case "themedGray":
        return theme.gray;
      case "themedText":
      default:
        return theme.text;
    }
  };

  return <Text style={[styles.label, { color: getTextColor() }]}>{label}</Text>;
};

export default PassLabel;

const styles = StyleSheet.create({
  label: {
    fontSize: FontSizes.xs,
    fontFamily:"Poppins Regular"
  },
});
