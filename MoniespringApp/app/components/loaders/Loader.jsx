import React, { useEffect, useState } from "react";
import { View, Image, StyleSheet, Modal } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
} from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Stop, Circle } from "react-native-svg";
import { useThemeColors } from "../../context/useThemeColors";
import { Colors } from "../../constants/Colors";

const PRIMARY = Colors.primary;
const GRAY = "#9e98b3";

const Loader = ({
  visible = true,
  mode = "ui", // "ui" | "strict"
  size = 50,
  strokeWidth = 8,
  showOverlay = false,
  onClose = () => {},
  imageSource = require("../../../assets/images/iconlist/loaderlo.png"),
}) => {
  const theme = useThemeColors();
  const SIZE = size;
  const STROKE = strokeWidth;
  const LOGO_SIZE = SIZE - 2 * STROKE;
  const RADIUS = (SIZE - STROKE) / 2;

  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const [modalVisible, setModalVisible] = useState(visible);

  useEffect(() => {
    setModalVisible(visible);
    if (visible) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 2000 }),
        -1,
        false
      );
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 400 }),
          withTiming(1, { duration: 400 })
        ),
        -1,
        false
      );
    } else {
      rotation.value = withTiming(0, { duration: 20 });
      scale.value = withTiming(1, { duration: 20 });
    }
  }, [visible]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
    width: SIZE,
    height: SIZE,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
  }));

  const handleClose = () => {
    if (mode === "strict") return;
    onClose?.({ mode });
  };

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
      accessible
      accessibilityLabel="Loading indicator"
    >
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: showOverlay
              ? "rgba(0,0,0,0.35)"
              : "rgba(0,0,0,0.0)",
          },
        ]}
        pointerEvents={visible ? "auto" : "none"}
      >
        <Animated.View style={[styles.ringWrapper, ringStyle]}>
          <Svg width={SIZE} height={SIZE}>
            <Defs>
              <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor={PRIMARY} />
                <Stop offset="100%" stopColor={GRAY} />
              </LinearGradient>
            </Defs>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke="url(#grad)"
              strokeWidth={STROKE}
              fill="none"
            />
          </Svg>
        </Animated.View>

        <Animated.View
          style={[
            styles.logoContainer,
            logoStyle,
            { backgroundColor: theme.bgSecondary },
          ]}
        >
          <Image
            source={imageSource}
            style={[
              styles.logo,
              { width: LOGO_SIZE * 0.8, height: LOGO_SIZE * 0.8 },
            ]}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default React.memo(Loader);

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center" },
  ringWrapper: { justifyContent: "center", alignItems: "center" },
  logoContainer: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: { resizeMode: "contain" },
});
