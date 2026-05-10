import React from "react";
import { TouchableOpacity } from "react-native";
import ThemedText from "../../themedui/ThemedText";
import styles from "../styles/PasscodeStyles";

export default function KeyButton({
  label,
  onPressIn,
  size = 55,
  fontSize = 25,
  disabled = false,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPressIn={() => !disabled && onPressIn?.(label)}
      style={[
        styles.key,
        styles.divider,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <ThemedText style={[styles.keyText, { fontSize }]}>{label}</ThemedText>
    </TouchableOpacity>
  );
}
