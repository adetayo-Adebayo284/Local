import React from "react";
import {
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
  View,
} from "react-native";
import { Colors } from "../../constants/Colors";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import { useThemeColors } from "../../context/useThemeColors";

export default function ThemedBtn({
  title,
  onPress,
  type = "filled",
  style,
  width,
  disabled = false,
  visible = true,
  loading = false,
  paddingVertical = spacing.pV10,
  disabledOpacity = 0.6,
  color = "#fff",
  fontSize = FontSizes.sm,
}) {
  const primaryColor = Colors.primary;
  const theme = useThemeColors();
  if (!visible) return null;

  const flatStyle = StyleSheet.flatten(style) || {};
  const customBg = flatStyle.backgroundColor;
  const customBorderColor = flatStyle.borderColor;
  const customBorderWidth = flatStyle.borderWidth;

  const pressableBackground =
    customBg ??
    (type === "filled"
      ? primaryColor
      : type === "outline"
      ? Colors.tint
      : "transparent");

  const pressableBorder = {
    borderColor: customBorderColor ?? undefined,
    borderWidth: customBorderWidth ?? 0,
  };

  return (
    <View
      style={[
        styles.wrapper,
        width !== undefined && { width }, // Apply width only if passed
        style, // Allow custom wrapper styles (margin, etc.)
        { opacity: disabled || loading ? disabledOpacity : 1 },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={disabled || loading ? undefined : onPress}
        disabled={disabled || loading}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        style={[
          styles.button,
          { paddingVertical },
          {
            backgroundColor: pressableBackground,
            ...pressableBorder,
            borderRadius: 30,
            overflow: "hidden", // Safe here — clips ripple only
          },
          width !== undefined
            ? { width: "100%" } // Fill wrapper when width is set
            : { width: "100%" }, // Always fill available space
        ]}
      >
        <ActivityIndicator
          color={color === "#fff" ? "#fff" : color}
          style={{ position: "absolute", opacity: loading ? 1 : 0 }}
          size="small"
        />

        <Text
          style={[
            styles.text,
            {
              color,
              fontSize,
              opacity: loading ? 0 : 1,
            },
            type === "outline" && { color: primaryColor },
          ]}
        >
          {title}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 30,
    alignSelf: "center",
  },
  button: {
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontFamily: "Poppins-Regular",
  },
});
