import React from "react";
import Svg, { Path } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const AutoLogIc = ({ size = 31 }) => {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 16h8c2.2 0 4 1.8 4 4v24c0 2.2-1.8 4-4 4h-8"
        stroke={theme.text}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M12 32H36m0 0l-8-8m8 8l-8 8"
        stroke={theme.constColor}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default AutoLogIc;
