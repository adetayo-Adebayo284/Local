import React from "react";
import {
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
} from "react-native";
import { Colors } from "../../constants/Colors";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";

export default function ThemedBtn({
  title,
  onPress,
  type = "filled",
  style,
  activeOpacity = 0.7,
  width = "100%",
  disabled = false,
  visible = true,
  loading = false,
  paddingVertical = spacing.pV10,
  disabledOpacity = 0.65, 
}) {
  const primaryColor = Colors.primary;

  if (!visible) return null;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        {
          paddingVertical,
        },
        type === "filled"
          ? { backgroundColor: primaryColor }
          : {
              borderColor: primaryColor,
              borderWidth: 1,
              backgroundColor: "transparent",
            },
        {
          width,
          alignSelf: "center",
          opacity: disabled || loading ? disabledOpacity : 1,
        },
        style,
      ]}
      onPress={!disabled && !loading ? onPress : null}
      activeOpacity={activeOpacity}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text
          style={[styles.text, type === "outline" && { color: primaryColor }]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}


const styles = StyleSheet.create({
  base: {
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-semiBold",
    color: "#fff",
  },
});
