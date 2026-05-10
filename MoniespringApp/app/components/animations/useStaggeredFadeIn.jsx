import { useRef, useEffect } from "react";
import { Animated } from "react-native";

export const useStaggeredFadeIn = (count, options = {}) => {
  const { delay = 100, duration = 400, translateYFrom = -20 } = options;

  const animations = useRef(
    Array(count)
      .fill(null)
      .map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const animConfigs = animations.map((anim) =>
      Animated.timing(anim, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      })
    );
    Animated.stagger(delay, animConfigs).start();
  }, [animations, delay, duration]);

  return animations.map((anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [Number(translateYFrom), 0], // <-- ensure number
        }),
      },
    ],
  }));
};
