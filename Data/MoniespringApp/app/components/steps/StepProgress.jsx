// components/StepProgress.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedText from "../themedui/ThemedText";
import FontSizes from "../../constants/FontSize";

const StepProgress = ({
  currentStep,
  totalSteps,
  size = 80,
  strokeWidth = 8,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = currentStep / totalSteps;
  const strokeDashoffset = circumference * (1 - progress);
  const theme = useThemeColors();

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      <Svg width={size} height={size}>
        {/* Background circle */}
        <Circle
          stroke={theme.gray}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <Circle
          stroke={theme.constColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <ThemedText style={styles.text}>
        {currentStep}/{totalSteps}
      </ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    right: 10,
    zIndex: 2,
  },
  text: {
    position: "absolute",
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Bold",
  },
});

export default StepProgress;
