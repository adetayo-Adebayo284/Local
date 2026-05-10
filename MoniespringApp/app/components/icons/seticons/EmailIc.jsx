import React from "react";
import Svg, { Rect, Polyline } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const EmailIc = ({ size = 21, color }) => {
  const theme = useThemeColors();
  const strokeColor = color || theme.text;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Rect
        x="4"
        y="12"
        width="56"
        height="40"
        rx="4"
        ry="4"
        stroke={strokeColor}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Polyline
        points="6,12 32,34 58,12"
        stroke={theme.constColor}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
};

export default EmailIc;
