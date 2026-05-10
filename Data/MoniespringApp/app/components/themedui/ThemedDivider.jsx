import { View, StyleSheet } from "react-native";
import React from "react";
import { useThemeColors } from "../../context/useThemeColors";
import { Colors } from "../../constants/Colors";

const ThemedDivider = ({
  width = "100%", 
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
          alignSelf: "center",
        },
        style,
      ]}
    />
  );
};

export default ThemedDivider;
