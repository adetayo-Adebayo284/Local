import React, { useEffect, useRef } from "react";
import { TouchableOpacity, Animated, StyleSheet } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";

const SWITCH_WIDTH = 40;
const SWITCH_HEIGHT = 25;
const THUMB_SIZE = 18;
const PADDING = 1;

const CustomSwitch = ({ value, onValueChange }) => {
  const offset = useRef(new Animated.Value(value ? 1 : 0)).current;
  const theme = useThemeColors();
  useEffect(() => {
    Animated.timing(offset, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const thumbTranslate = offset.interpolate({
    inputRange: [0, 1],
    outputRange: [PADDING, SWITCH_WIDTH - THUMB_SIZE - PADDING],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onValueChange(!value)}
      style={[
        styles.container,
        { backgroundColor: value ? theme.constColor : theme.gray },
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            transform: [{ translateX: thumbTranslate }],
          },
        ]}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SWITCH_WIDTH,
    height: SWITCH_HEIGHT,
    borderRadius: SWITCH_HEIGHT / 2,
    padding: PADDING,
    justifyContent: "center",
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 1,
    backgroundColor: "#fff",
  },
});

export default CustomSwitch;
