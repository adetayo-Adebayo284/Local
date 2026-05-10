import React from "react";
import { Animated, View, StyleSheet } from "react-native";

export default function Sheet({
  translateY,
  sheetHeight,
  panHandlers,
  theme,
  children,
}) {
  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          height: sheetHeight,
          transform: [{ translateY }],
          backgroundColor: theme?.bgSecondary,
        },
      ]}
      {...panHandlers}
    >
      <View style={styles.handleContainer}>
        <View style={styles.handle} />
      </View>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    width: "100%",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: "hidden",
  },
  handleContainer: { alignItems: "center", paddingTop: 10, paddingBottom: 6 },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 10,
    backgroundColor: "#9e98b3",
  },
});
