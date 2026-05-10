import { CircleIc } from "../../icons/globalicons/Globalicons";
import React, { memo } from "react";
import { Pressable, Text, Animated } from "react-native";
import CustomInput from "../../input/components/CustomInput";

const PinCell = memo(function PinCell({
  idx,
  digit,
  scale,
  filled,
  showDigit,
  showToggleEye,
  isVisibleFn,
  onPress,
  styles,   
  active,
  theme,
}) {
  // choose whether to display digit or dot
  const showPlainDigit =
    showDigit || (showToggleEye && isVisibleFn && isVisibleFn("passcode"));

  return (
    <Pressable
      key={idx}
      onPress={() => onPress(idx)}
      style={[
        styles.pinInput,
        {
          backgroundColor: theme.bgPrimary,
          borderColor: theme.bgSecondary,
        },
        active && styles.activePinInput,
      ]}
      accessibilityLabel={`pin-cell-${idx}`}
      accessible
    >
      {filled ? (
        showPlainDigit ? (
          <Text style={[styles.digitText, { color: theme.text }]}>{digit}</Text>
        ) : (
          <Animated.View
            style={{
              transform: [{ scale: scale || 1 }],
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircleIc width={10} height={10} color={theme.text} />
          </Animated.View>
        )
      ) : (
        <Text style={[styles.emptyDot]}> </Text>
      )}
      
    </Pressable>
  );
});

export default PinCell;
