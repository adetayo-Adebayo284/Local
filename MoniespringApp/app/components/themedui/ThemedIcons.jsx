import React from "react";
import Svg, { Path } from "react-native-svg";

const ThemedIcons = ({
  pathData,
  size = 24,
  strokeWidth = 2,
  color = "#000",
  style,
}) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {(Array.isArray(pathData) ? pathData : [pathData]).map((d, index) => (
        <Path key={index} d={d} fill={strokeWidth === 0 ? color : "none"} />
      ))}
    </Svg>
  );
};

export default ThemedIcons;
