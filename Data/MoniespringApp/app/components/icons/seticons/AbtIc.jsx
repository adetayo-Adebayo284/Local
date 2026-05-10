import React from "react";
import Svg, { Circle, Path, G } from "react-native-svg";
import { useThemeColors } from "../../../context/useThemeColors";

const AbtIc = ({ size = 26, color }) => {
  const theme = useThemeColors();
  const strokeColor = color || theme.text;

  return (
    <Svg width={size} height={size} viewBox="0 0 512 512" fill="none">
      <Circle
        cx="256"
        cy="256"
        r="200"
        stroke={strokeColor}
        strokeWidth={25}
        fill="none"
      />
      <G scale={0.7} origin="256,256">
        <Path
          d="M256 144c-23.7 0-44.3 9.8-59.2 24.8-9.2 9.2-9.2 24.1 0 33.3s24.1 9.2 33.3 0C238.2 194.8 246.4 192 256 192c17.6 0 32 14.4 32 32 0 9.1-3.9 17.3-10.2 23.1l-26.3 23.4c-8.3 7.4-13.5 18.1-13.5 29.5V320c0 13.3 10.7 24 24 24s24-10.7 24-24v-3.9l17.3-15.4C330.6 285.4 352 250.3 352 224c0-53-43-80-96-80zM256 368a32 32 0 1 0 0 64 32 32 0 1 0 0-64z"
          fill={theme.constColor}
        />
      </G>
    </Svg>
  );
};

export default AbtIc;
