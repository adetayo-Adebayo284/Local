import { View, StyleSheet } from "react-native";
import React from "react";
import { useThemeColors } from "../../context/useThemeColors";

const ThemedDivider = ({
  width = StyleSheet.hairlineWidth,
  height = StyleSheet.hairlineWidth,
  backgroundColor,
  style,
}) => {
  const theme = useThemeColors();

  return (
    <View
      style={[
        {
          width,
          height,
          backgroundColor: backgroundColor ?? theme.dividerpay,
          alignSelf: "flex-start",
        },
        style,
      ]}
    />
  );
};

export default ThemedDivider;
