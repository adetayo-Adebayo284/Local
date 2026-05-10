import { View } from "react-native";
import React from "react";
import { useThemeColors } from "../../context/useThemeColors";

const ThemedCard = ({ style, ...props }) => {
  const theme = useThemeColors();
  return (
    <View
      style={[
        {
          backgroundColor: theme.bgSecondary,
        },
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedCard;
