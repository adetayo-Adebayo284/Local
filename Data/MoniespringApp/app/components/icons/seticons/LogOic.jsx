import React from "react";
import Svg, { Path } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";
import { Colors } from "../../../constants/Colors";

const LogOic = ({ size = 31 }) => {
  const theme = useThemeColors();

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M32 16h8c2.2 0 4 1.8 4 4v24c0 2.2-1.8 4-4 4h-8"
        stroke={Colors.warning}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M36 32H12
           m0 0l8-8
           m-8 8l8 8"
        stroke={Colors.warning}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};
export default LogOic;
