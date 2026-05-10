// hooks/usePinAnimations.js
import { useRef } from "react";
import { Animated, Easing } from "react-native";

const defaultOpts = {
  popScale: 1.18,
  popDuration: 140,
  settleDuration: 80,
  resetDuration: 120,
};

export default function usePinAnimations(optsOrLength = {}) {
  // allow calling usePinAnimations(6) or usePinAnimations({ pinLength: 6, ...opts })
  let pinLength = 6;
  let opts = { ...defaultOpts };

  if (typeof optsOrLength === "number") {
    pinLength = optsOrLength;
  } else if (typeof optsOrLength === "object" && optsOrLength !== null) {
    pinLength = optsOrLength.pinLength ?? pinLength;
    opts = { ...opts, ...optsOrLength };
  }

  const { popScale, popDuration, settleDuration, resetDuration } = opts;

  // animated values for this instance (one hook per grid)
  const pinScales = useRef(
    Array.from({ length: pinLength }, () => new Animated.Value(0))
  ).current;

  const prevLenRef = useRef(0);

  const countFilled = (values) =>
    Array.isArray(values)
      ? values.filter((v) => v !== undefined && v !== "" && v !== null).length
      : 0;

  const animateOnChange = (values = []) => {
    const curr = countFilled(values);
    const prev = prevLenRef.current;

    if (curr > prev) {
      // new digit added -> animate that index
      const idx = curr - 1;
      if (!pinScales[idx]) return;
      pinScales[idx].setValue(0);
      Animated.sequence([
        Animated.timing(pinScales[idx], {
          toValue: popScale,
          duration: popDuration,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pinScales[idx], {
          toValue: 1,
          duration: settleDuration,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (curr < prev) {
      // digit removed -> reset previous index
      const idx = prev - 1;
      if (pinScales[idx]) {
        Animated.timing(pinScales[idx], {
          toValue: 0,
          duration: resetDuration,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }).start();
      }
    } else {
      // lengths equal -> set all values according to filled state
      for (let i = 0; i < pinLength; i++) {
        const filled = !!values[i];
        pinScales[i].setValue(filled ? 1 : 0);
      }
    }

    prevLenRef.current = curr;
  };

  const getScales = () => pinScales;

  const reset = () => {
    for (let i = 0; i < pinLength; i++) {
      pinScales[i].setValue(0);
    }
    prevLenRef.current = 0;
  };

  return { getScales, animateOnChange, reset, pinScales };
}
