import React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const SmsIc = ({ size = 28, color }) => {
  const theme = useThemeColors();
  const strokeColor = color || theme.text;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 10c-13 0-22 7.5-22 17 0 5.5 3.1 10.5 8.3 13.4 
        -0.8 3.2 -1.7 6.1 -2.8 8.9 
        3.7-2 7.3-4.4 10.7-6.7h5.8c13 0 22-7.5 22-17S45 10 32 10z"
        stroke={strokeColor}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx="24" cy="30" r="2" fill={theme.constColor} />
      <Circle cx="32" cy="30" r="2" fill={theme.constColor} />
      <Circle cx="40" cy="30" r="2" fill={theme.constColor} />
    </Svg>
  );
};

export default SmsIc;
