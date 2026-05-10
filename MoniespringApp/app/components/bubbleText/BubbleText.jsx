// BubbleText.js
import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function BubbleText({
  title = "",
  backgroundColor = "#262A63",
  textColor = "#fff",
  maxWidth = 190, // restrict bubble width, forces wrapping
  triangleAlign = "center", // "left" | "right" | "center" | number(0..1)
  triangleDirection = "top", // "top" | "bottom"
  triangleSize = 10,
  triangleHeight = 8,
  style,
  textStyle,
}) {
  const [bubbleWidth, setBubbleWidth] = useState(null);

  const triangleBase = triangleSize * 2;

  // compute left offset (after measuring bubble width)
  let trianglePositionStyle = {};
  if (bubbleWidth != null) {
    let centerX;
    if (typeof triangleAlign === "number") {
      const f = clamp(triangleAlign, 0, 1);
      const innerWidth = Math.max(0, bubbleWidth);
      centerX = innerWidth * f;
    } else if (triangleAlign === "left") {
      centerX = 20; // near text start
    } else if (triangleAlign === "right") {
      centerX = bubbleWidth - 20; // near text end
    } else {
      centerX = bubbleWidth / 2;
    }

    let left = centerX - triangleBase / 2;
    left = clamp(left, 0, Math.max(0, bubbleWidth - triangleBase));
    trianglePositionStyle.left = left;
  } else {
    trianglePositionStyle.alignSelf = "center";
  }

  const triangleStyle = {
    position: "absolute",
    borderLeftWidth: triangleSize,
    borderRightWidth: triangleSize,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomWidth: triangleDirection === "top" ? triangleHeight : 0,
    borderTopWidth: triangleDirection === "bottom" ? triangleHeight : 0,
    borderBottomColor:
      triangleDirection === "top" ? backgroundColor : "transparent",
    borderTopColor:
      triangleDirection === "bottom" ? backgroundColor : "transparent",
    borderTopColor:
      triangleDirection === "top" ? "transparent" : backgroundColor,
    borderBottomColor:
      triangleDirection === "bottom" ? "transparent" : backgroundColor,

    ...trianglePositionStyle,
    [triangleDirection === "top" ? "top" : "bottom"]: -triangleHeight,
  };

  return (
    <View
      onLayout={(e) => setBubbleWidth(e.nativeEvent.layout.width)}
      style={[styles.bubble, { backgroundColor, maxWidth }, style]}
    >
      <View style={triangleStyle} />
      <Text style={[styles.text, { color: textColor }, textStyle]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    borderRadius: 12,
    paddingVertical: spacing.pV6,
    paddingHorizontal: spacing.pH6,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: FontSizes.xs,
    lineHeight: 14,
    flexShrink: 1,
  },
});
