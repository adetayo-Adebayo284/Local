import React from "react";
import Svg, { Polyline, Line } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const DevIc = ({ size = 28, color }) => {
  const theme = useThemeColors();
  const strokeColor = color || theme.text;
  const fill = "none";

  return (
    <Svg width={size} height={size} viewBox="0 0 640 512" fill="none">
      <Polyline
        points="64,128 192,256 64,384"
        stroke={strokeColor}
        strokeWidth={32}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={fill}
      />
      <Line
        x1="240"
        y1="384"
        x2="416"
        y2="384"
        stroke={theme.constColor}
        strokeWidth={25}
        strokeLinecap="round"
        fill={fill}
      />
    </Svg>
  );
};

export default DevIc;
