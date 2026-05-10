import React from "react";
import Svg, { Line, Path } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const CloseIc = ({ size = 30, color }) => {
  const theme = useThemeColors();
  const strokeColor = color || theme.text;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Line
        x1="32"
        y1="15"
        x2="32"
        y2="32"
        stroke={theme.constColor}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M20 20 A16 16 0 1 0 44 20"
        stroke={strokeColor}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
};

export default CloseIc;
