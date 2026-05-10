import { View } from "react-native";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../../context/useThemeColors";

const ThemedView = ({
  style,
  withSafeBottom = false,
  extraBottom = 16,
  ...props
}) => {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        {
          backgroundColor: theme.bgPrimary,
          paddingBottom: withSafeBottom ? insets.bottom + extraBottom : 0,
        },
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedView;
