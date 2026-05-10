// SafeLayout.js
import React from "react";
import { StyleSheet } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";


import ThemedCard from "../themedui/ThemedCard";

export const SafeLayCard = ({ children }) => {
  const insets = useSafeAreaInsets();

  return (
    <ThemedCard style={[styles.container, { paddingTop: insets.top }]}>
      {children}
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
});
