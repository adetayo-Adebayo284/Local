import React from "react";
import { TouchableOpacity } from "react-native";

import styles from "../styles/PasscodeStyles";

export default function IconKeyButton({
  children,
  onPress,
  size = 55,
  accessibilityLabel,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.iconKey,
        styles.divider,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {children}
    </TouchableOpacity>
  );
}
