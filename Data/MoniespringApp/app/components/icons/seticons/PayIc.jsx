import React from "react";
import Svg, { Path, Rect, Line } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const PayIc = ({ size = 25, color = "#000" }) => {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M20 24v-6a12 12 0 0 1 24 0v6"
        stroke={theme.text}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Rect
        x="16"
        y="24"
        width="32"
        height="28"
        rx="4"
        stroke={theme.text}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Line
        x1="32"
        y1="34"
        x2="32"
        y2="40"
        stroke={theme.constColor}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default PayIc;
