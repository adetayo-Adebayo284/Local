// import React, { useRef, useState, useEffect } from "react";
// import { View, Animated, StyleSheet, Easing } from "react-native";

// const AnimatedHeight = ({
//   children,
//   style,
//   duration = 350,
//   minHeight = 0,
//   easing = Easing.out(Easing.cubic),
// }) => {
//   const [measuredHeight, setMeasuredHeight] = useState(minHeight);
//   const animatedHeight = useRef(new Animated.Value(minHeight)).current;

//   useEffect(() => {
//     Animated.timing(animatedHeight, {
//       toValue: measuredHeight,
//       duration,
//       easing,
//       useNativeDriver: false,
//     }).start();
//   }, [measuredHeight]);

//   return (
//     <Animated.View
//       style={[style, { height: animatedHeight, overflow: "hidden" }]}
//     >
//       <View
//         style={styles.contentWrapper}
//         onLayout={(e) => {
//           const h = e.nativeEvent.layout.height;
//           if (h !== measuredHeight) {
//             setMeasuredHeight(h);
//           }
//         }}
//       >
//         {children}
//       </View>
//     </Animated.View>
//   );
// };

// export default AnimatedHeight;

// const styles = StyleSheet.create({
//   contentWrapper: {
//     position: "absolute",
//     left: 0,
//     right: 0,
//   },
// });

import React, { useRef, useState, useEffect } from "react";
import { View, Animated, StyleSheet, Easing } from "react-native";

const AnimatedHeight = ({
  children,
  style,
  // defaults
  duration = 350,
  minHeight = 0,
  easing = Easing.out(Easing.cubic),
  animationType = "spring", // "spring" | "timing"
  // springConfig example: { stiffness: 120, damping: 18, mass: 1, overshootClamping: true }
  springConfig = {
    stiffness: 120,
    damping: 18,
    mass: 1,
    overshootClamping: true,
  },
  // timingConfig is fallback if animationType === "timing"
  timingConfig = {},
}) => {
  const [measuredHeight, setMeasuredHeight] = useState(minHeight);
  const animatedHeight = useRef(new Animated.Value(minHeight)).current;

  // refs for debouncing & running animation handle
  const measureTimer = useRef(null);
  const runningAnim = useRef(null);

  useEffect(() => {
    // start animation whenever measuredHeight changes
    // stop any previous animation first
    if (runningAnim.current && runningAnim.current.stop) {
      try {
        runningAnim.current.stop();
      } catch (e) {
        /* ignore stop errors */
      }
      runningAnim.current = null;
    }

    if (animationType === "spring") {
      const anim = Animated.spring(animatedHeight, {
        toValue: measuredHeight,
        useNativeDriver: false, // height layout cannot use native driver
        // spread springConfig; modern RN supports stiffness/damping/mass
        ...springConfig,
      });
      runningAnim.current = anim;
      anim.start(() => {
        runningAnim.current = null;
      });
    } else {
      // timing
      const anim = Animated.timing(animatedHeight, {
        toValue: measuredHeight,
        duration,
        easing,
        useNativeDriver: false,
        ...timingConfig,
      });
      runningAnim.current = anim;
      anim.start(() => {
        runningAnim.current = null;
      });
    }

    // cleanup not strictly necessary here
    return () => {
      if (runningAnim.current && runningAnim.current.stop) {
        try {
          runningAnim.current.stop();
        } catch (e) {
          /* ignore */
        }
        runningAnim.current = null;
      }
    };
    // only re-run when measuredHeight or animation options change
  }, [
    measuredHeight,
    animationType,
    duration,
    easing,
    springConfig,
    timingConfig,
  ]);

  // debounce layout measurements to avoid rapid jumps
  const handleLayout = (e) => {
    const h = e.nativeEvent.layout.height;
    // if same or negligible change, ignore
    if (Math.abs(h - measuredHeight) < 0.5) return;

    if (measureTimer.current) {
      clearTimeout(measureTimer.current);
    }
    // wait a short moment to coalesce multiple layout events (adjust 40ms to taste)
    measureTimer.current = setTimeout(() => {
      setMeasuredHeight(h);
      measureTimer.current = null;
    }, 40);
  };

  // optional: expose a way to instantly set animated value (not used by default)
  // animatedHeight.setValue(someValue);

  return (
    <Animated.View
      style={[style, { height: animatedHeight, overflow: "hidden" }]}
    >
      <View style={styles.contentWrapper} onLayout={handleLayout}>
        {children}
      </View>
    </Animated.View>
  );
};

export default AnimatedHeight;

const styles = StyleSheet.create({
  contentWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
  },
});
