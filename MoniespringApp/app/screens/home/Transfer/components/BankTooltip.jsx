import React, { useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { useThemeColors } from "../../../../context/useThemeColors";
import { spacing } from "../../../../utils/responsive/Spacing";
import FontSizes from "../../../../constants/FontSize";
import ThemedText from "../../../../components/themedui/ThemedText";
import ThemedView from "../../../../components/themedui/ThemedView";

export default function BankTooltip({
  title = "Moniespring",
  icon,
  onPress = () => {},
  style,
  iconStyle,
}) {
  const theme = useThemeColors();
  const [bubbleWidth, setBubbleWidth] = useState(null);

  const triangleSize = 12;
  const triangleHeight = 10;
  const triangleBase = triangleSize * 2;

  let trianglePositionStyle = {};

  if (bubbleWidth != null) {
    const centerX = 25;
    let left = centerX - triangleBase / 2;
    if (left < 0) left = 0;
    trianglePositionStyle.left = left;
  } else {
    trianglePositionStyle.alignSelf = "flex-start";
  }

  const triangleStyle = {
    position: "absolute",
    top: -triangleHeight,
    borderLeftWidth: triangleSize,
    borderRightWidth: triangleSize,
    borderBottomWidth: triangleHeight,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: theme.bgPrimary,
    ...trianglePositionStyle,
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onLayout={(e) => setBubbleWidth(e.nativeEvent.layout.width)}
      onPress={onPress}
      style={[
        styles.bubble,
        { backgroundColor: theme.bgPrimary, width: 310 },
        style,
      ]}
    >
      <View style={triangleStyle} />

      <ThemedView style={styles.row}>
        {icon && <Image source={icon} style={[styles.icon, iconStyle]} />}
        <ThemedText style={styles.text}>{title}</ThemedText>
      </ThemedView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bubble: {
    borderRadius: 12,
    paddingVertical: spacing.pV12,
    paddingHorizontal: spacing.pH16,
    alignSelf: "flex-start",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 30,
    height: 30,
    marginRight: 10,
    resizeMode: "contain",
  },
  text: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    flexShrink: 1,
  },
});
