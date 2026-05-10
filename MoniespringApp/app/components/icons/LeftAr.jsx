import React from "react";
import Svg, { Path, G } from "react-native-svg";
import { useThemeColors } from "../../context/useThemeColors";

export default function LeftAr({ size = 24, color, scale = 1 }) {
  const theme = useThemeColors();
  const iconColor = color || theme.text;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <G transform={`scale(${scale}) translate(${12 * (1 - scale)},${12 * (1 - scale)})`}>
        <Path
          fill={iconColor}
          d= "m14.5,19c-.133,0-.267-.053-.365-.158l-4.142-4.43c-.636-.636-.993-1.496-.993-2.412s.357-1.776,1.004-2.424l4.13-4.418c.188-.203.505-.211.707-.023.202.188.212.505.024.707l-4.142,4.43c-.471.471-.723,1.08-.723,1.729s.252,1.258.711,1.717l4.154,4.441c.188.202.178.519-.024.707-.096.09-.219.135-.341.135Z"
        />
      </G>
    </Svg>
  );
}
