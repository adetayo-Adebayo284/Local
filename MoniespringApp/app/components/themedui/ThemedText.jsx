import { Text } from "react-native";
import { Colors } from "../../constants/Colors";
import { ThemeContext } from "../../context/ThemeContext";
import React, { useContext } from "react";
import { useThemeColors } from "../../context/useThemeColors";

const ThemedText = ({ style, ...props }) => {
  const theme = useThemeColors();
  return (
    <Text
      style={[
        {
          color: theme.text,
        },
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedText;
