import React, { useEffect, useRef } from "react";
import { Animated, Easing, InteractionManager } from "react-native";

const AnimatedEntryView = ({
  children,
  delay = 0,
  duration = 300,
  from = "top",
  offset = 20,
  style,
  waitForInteractions = true,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let translateFrom = 0;
    switch (from) {
      case "bottom":
        translateFrom = offset;
        break;
      case "top":
        translateFrom = -offset;
        break;
      case "left":
        translateFrom = -offset;
        break;
      case "right":
        translateFrom = offset;
        break;
    }

    translateAnim.setValue(translateFrom);

    const animate = () => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration,
          delay,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease),
        }),
        Animated.timing(translateAnim, {
          toValue: 0,
          duration,
          delay,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease),
        }),
      ]).start();
    };

    if (waitForInteractions) {
      const interaction = InteractionManager.runAfterInteractions(animate);
      return () => interaction.cancel();
    } else {
      animate();
    }
  }, [delay, duration, from]);

  const transformStyle = {
    transform:
      from === "left" || from === "right"
        ? [{ translateX: translateAnim }]
        : [{ translateY: translateAnim }],
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[style, { opacity: fadeAnim }, transformStyle]}
    >
      {children}
    </Animated.View>
  );
};

export default AnimatedEntryView;
