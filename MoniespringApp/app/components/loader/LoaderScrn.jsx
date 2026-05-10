import React from "react";
import { View, StyleSheet, BackHandler, Platform } from "react-native";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import Loader from "./Loader";

export default function LoaderScrn() {
  const route = useRoute();
  const dbg = route.params?.dbg ?? false;

  // Block back press only in dev/debug mode
  useFocusEffect(
    React.useCallback(() => {
      if (!dbg) return;

      const onBackPress = () => true;
      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => sub.remove();
    }, [dbg])
  );

  return (
    <View style={styles.container}>
      <Loader />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)", // ← Dark semi-transparent overlay (premium look)
    justifyContent: "center",
    alignItems: "center",
  },
});
