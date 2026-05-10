import { Text } from "react-native";
import React from "react";
import { useThemeColors } from "../../context/useThemeColors";
import { Colors } from "../../constants/Colors";

const ThemedGray = ({ style, ...props }) => {
  const theme = useThemeColors();
  return (
    <Text
      style={[
        {
          color: theme.gray,
        },
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedGray;
