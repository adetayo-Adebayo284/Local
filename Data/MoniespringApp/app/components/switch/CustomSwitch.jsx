import * as React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  I18nManager,
} from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import { CheckCircleIc, CancelCircleIc } from "../icons/IconsMap";

function IconSwitch({
  value: controlledValue,
  onValueChange,
  defaultValue = false,
  size = 29,
  width = 54,
  disabled = false,
  style,
  hitSlop = 6,
  testID,
  offColor = "#D8D8DC",
}) {
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = React.useState(
    isControlled ? controlledValue : defaultValue
  );

  // sync controlled
  React.useEffect(() => {
    if (isControlled) setInternalValue(controlledValue);
  }, [controlledValue, isControlled]);

  const anim = React.useRef(new Animated.Value(internalValue ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.spring(anim, {
      toValue: internalValue ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 120,
    }).start();
  }, [internalValue]);

  // --- Layout math ---
  const trackHeight = Math.max(size, 20);
  const trackRadius = trackHeight / 2;
  const theme = useThemeColors();
  const thumbSize = trackHeight - 4;
  const padding = (trackHeight - thumbSize) / 2;
  const travel = width - thumbSize - padding * 2;

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: I18nManager.isRTL ? [-travel, 0] : [0, travel],
  });

  const handleToggle = () => {
    if (disabled) return;
    const next = !internalValue;
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  };

  return (
    <Pressable
      onPress={handleToggle}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole="switch"
      accessibilityState={{ checked: internalValue, disabled }}
      style={[{ width, height: trackHeight }, style]}
      testID={testID}
    >
      {/* Track */}
      <View
        style={[
          styles.track,
          {
            width,
            height: trackHeight,
            borderRadius: trackRadius,
            backgroundColor: internalValue ? theme.constColor : offColor,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      />

      {/* Thumb */}
      <Animated.View
        style={[
          styles.thumb,
          {
            width: thumbSize,
            height: thumbSize,
            borderRadius: thumbSize / 2,

            transform: [{ translateX }],
            top: padding,
            left: padding,
          },
        ]}
      >
        {internalValue ? (
          <CheckCircleIc size={Math.round(thumbSize * 0.92)} />
        ) : (
          <CancelCircleIc size={Math.round(thumbSize * 0.92)} />
        )}
      </Animated.View>
    </Pressable>
  );
}

export default function CustomSwitch(props) {
  const theme = useThemeColors();

  return (
    <IconSwitch
      {...props}
      size={props.size ?? 10}
      width={props.width ?? 40}
      offColor={props.offColor ?? "#D8D8DC"}
      style={[props.style]}
    />
  );
}

const styles = StyleSheet.create({
  track: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  thumb: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
});
