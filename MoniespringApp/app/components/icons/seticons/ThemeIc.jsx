import React from "react";
import Svg, { Circle, Line } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const ThemeIc = ({ size = 28, color }) => {
  const theme = useThemeColors();
  const strokeColor = color || theme.text;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Circle cx="32" cy="32" r="8" fill={theme.constColor} />
      <Line
        x1="32"
        y1="12"
        x2="32"
        y2="4"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="32"
        y1="52"
        x2="32"
        y2="60"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="52"
        y1="32"
        x2="60"
        y2="32"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="12"
        y1="32"
        x2="4"
        y2="32"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="48.5"
        y1="15.5"
        x2="54"
        y2="10"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="15.5"
        y1="48.5"
        x2="10"
        y2="54"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="48.5"
        y1="48.5"
        x2="54"
        y2="54"
        stroke={strokeColor}
        strokeWidth={3}
      />
      <Line
        x1="15.5"
        y1="15.5"
        x2="10"
        y2="10"
        stroke={strokeColor}
        strokeWidth={3}
      />
    </Svg>
  );
};

export default ThemeIc;
