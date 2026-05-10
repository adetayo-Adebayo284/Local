import React, { useEffect, useRef, useState, memo } from "react";
import {
  View,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  Image,
} from "react-native";
import { Colors } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";

const LoaderImage = require("../../../assets/images/iconlist/loaderlo.png");

const RING_SIZE = 50;
const INNER_SIZE = 50;

function Loader() {
  const ringRotate = useRef(new Animated.Value(0)).current;
  const outerPulses = useRef([new Animated.Value(0)]).current;
  const imageScale = useRef(new Animated.Value(1)).current;
  const ringScale = useRef(new Animated.Value(1)).current;
  const [imgError, setImgError] = useState(false);
  const theme = useThemeColors();
  useEffect(() => {
    // Continuous rotation
    Animated.loop(
      Animated.timing(ringRotate, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    const pulseDuration = 400; // grow/shrink duration

    const pulseAnimation = () => {
      Animated.sequence([
        // scale up
        Animated.parallel([
          Animated.timing(imageScale, {
            toValue: 1.08,
            duration: pulseDuration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringScale, {
            toValue: 1.15,
            duration: pulseDuration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        // spawn ripple at peak
        Animated.timing(outerPulses[0], {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        // scale back
        Animated.parallel([
          Animated.timing(imageScale, {
            toValue: 1,
            duration: pulseDuration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringScale, {
            toValue: 1,
            duration: pulseDuration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        // reset ripple and repeat
        outerPulses[0].setValue(0);
        pulseAnimation();
      });
    };

    pulseAnimation();

    return () => {
      ringRotate.stopAnimation();
      imageScale.stopAnimation();
      ringScale.stopAnimation();
      outerPulses.forEach((p) => p.stopAnimation && p.stopAnimation());
    };
  }, []);

  const ringSpin = ringRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // ripple interpolation
  const rippleScale = outerPulses[0].interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.5],
  });
  const rippleOpacity = outerPulses[0].interpolate({
    inputRange: [0, 0.08, 0.5, 1],
    outputRange: [0, 0.55, 0.32, 0],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.outerHalo,
          {
            width: RING_SIZE * 1.2,
            height: RING_SIZE * 1.2,
            borderRadius: (RING_SIZE * 1.2) / 2,
            transform: [{ scale: rippleScale }],
            opacity: rippleOpacity,
            position: "absolute",
          },
        ]}
      />

      <Animated.View
        style={[
          styles.rotatingRing,
          { backgroundColor: theme.bgSecondary },
          { transform: [{ rotate: ringSpin }, { scale: ringScale }] },
        ]}
        pointerEvents="none"
      />

      {!imgError && (
        <Animated.Image
          source={LoaderImage}
          onError={() => setImgError(true)}
          style={[styles.logo, { transform: [{ scale: imageScale }] }]}
          resizeMode="contain"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  outerHalo: { backgroundColor: Colors.tintLighter },
  rotatingRing: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 2,
    borderColor: Colors.primary,
    opacity: 8,
  },
  logo: { width: INNER_SIZE, height: INNER_SIZE },
});

export default memo(Loader);
