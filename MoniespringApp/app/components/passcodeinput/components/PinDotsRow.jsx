import React, { useRef, useEffect } from "react";
import { View, Animated, StyleSheet } from "react-native";
import PinDot from "./PinDot";
import styles from "../styles/PasscodeStyles";

export default function PinDotsRow({ code = [], length = 6, dotSize = 18 }) {
  const animations = useRef(
    Array.from({ length }, () => new Animated.Value(1))
  ).current;
  const prevLenRef = useRef(code.length);

  useEffect(() => {
    const prev = prevLenRef.current;
    const curr = code.length;

    if (curr > prev) {
      const animateIndex = curr - 1;
      if (animations[animateIndex]) {
        Animated.sequence([
          Animated.timing(animations[animateIndex], {
            toValue: 1.6,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.spring(animations[animateIndex], {
            toValue: 1,
            friction: 5,
            tension: 120,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }

    if (curr < prev) {
      const removedIndex = curr;
      if (animations[removedIndex]) animations[removedIndex].setValue(1);
    }

    prevLenRef.current = curr;
  }, [code, animations]);

  return (
    <View style={styles.dotsRow}>
      {Array.from({ length }).map((_, idx) => (
        <PinDot
          key={idx}
          filled={code[idx] !== undefined}
          size={dotSize}
          scale={animations[idx]}
        />
      ))}
    </View>
  );
}
