import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const ThemedGradient = ({
  children,
  style = {},
  gradientColors = null,
  gradientLocations = null,
  gradientStart = { x: 0, y: 0 },
  gradientEnd = { x: 0, y: 1 },
}) => {
  if (!Array.isArray(gradientColors) || gradientColors.length === 0) {
    return <View style={[styles.container, style]}>{children}</View>;
  }

  return (
    <LinearGradient
      colors={gradientColors}
      locations={gradientLocations}
      start={gradientStart}
      end={gradientEnd}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});

export default ThemedGradient;
