import React from "react";
import { Animated, TouchableWithoutFeedback, StyleSheet } from "react-native";

export default function Backdrop({ onPress, opacity }) {
  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <Animated.View style={[styles.backdrop, { opacity }]} />
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "#000000ff" },
});
