import React from "react";
import { View, Animated } from "react-native";
import styles from "../styles/styles";
import { Colors } from "../../../../../constants/Colors";
const DotBar = ({
  data = [],
  scrollX,
  SNAP_INTERVAL,
  activeBg = Colors.primary,
  dotsHeight = 24,
}) => {
  return (
    <View
      pointerEvents="none"
      style={[styles.dotsOverlay, { height: dotsHeight, bottom: 0 }]}
    >
      {data.map((_, i) => {
        const range = SNAP_INTERVAL * 2;
        const inputRange = [
          (i - 1) * SNAP_INTERVAL,
          i * SNAP_INTERVAL,
          (i + 1) * SNAP_INTERVAL,
        ];

        const mainOpacity = scrollX.interpolate({
          inputRange: [
            i * SNAP_INTERVAL - range,
            i * SNAP_INTERVAL,
            i * SNAP_INTERVAL + range,
          ],
          outputRange: [0.35, 1, 0.35],
          extrapolate: "clamp",
        });

        const scaleAnim = scrollX.interpolate({
          inputRange,
          outputRange: [0.9, 1.15, 0.9],
          extrapolate: "clamp",
        });

        return (
          <Animated.View
            key={`dot-${i}`}
            style={[
              styles.dot,
              {
                transform: [{ scale: scaleAnim }],
                opacity: mainOpacity,
                backgroundColor: activeBg,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

export default React.memo(DotBar);
