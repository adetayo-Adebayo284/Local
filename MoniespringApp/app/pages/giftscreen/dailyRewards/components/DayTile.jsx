// components/DailyRewards/DayTile.jsx
import React from "react";
import { View, Image } from "react-native";
import ThemedView from "../../../../components/themedui/ThemedView";
import ThemedText from "../../../../components/themedui/ThemedText";

import { useThemeColors } from "../../../../context/useThemeColors";
import { Colors } from "../../../../constants/Colors";
import { spacing } from "../../../../utils/responsive/Spacing";
import FontSizes from "../../../../constants/FontSize";

/**
 * DayTile: presentational component for a single day.
 *
 * props:
 *  - it: { id, label, status }
 *  - overallIndex: number (0..6)
 *  - circleSize: number
 *  - imageSize: number
 *  - tileWidth: number
 */
export default function DayTile({
  it,
  overallIndex,
  circleSize,
  imageSize,
  tileWidth,
}) {
  const theme = useThemeColors();
  const lastIndex = 6;

  const iconFor = (status, idx) => {
    if (idx === lastIndex)
      return require("../../../../../assets/images/iconlist/finalDayClaimed.png");

    if (status === "claimed")
      return require("../../../../../assets/images/iconlist/check.png");
    if (status === "missed")
      return require("../../../../../assets/images/iconlist/resultFailed.png");
    return require("../../../../../assets/images/iconlist/springcash_nobg.webp");
  };

  const textColor =
    it.status === "claimed"
      ? theme.constColor
      : it.status === "missed"
      ? Colors.failed
      : undefined;

  const isLast = overallIndex === lastIndex;

  return (
    <ThemedView
      style={[
        {
          width: tileWidth,
          height: 70,
          borderRadius: 10,
          alignItems: "center",
          paddingTop: spacing.pH10,
          paddingBottom: spacing.pH8,
          backgroundColor:
            it.status === "claimed" || it.status === "missed"
              ? theme.bgPrimary
              : theme.tint,
          opacity: it.status === "claimed" || it.status === "missed" ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 5,
          backgroundColor:
            it.status === "missed" || isLast ? "transparent" : theme.constColor,
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
        }}
      >
        <Image
          source={iconFor(it.status, overallIndex)}
          style={{ width: imageSize, height: imageSize, resizeMode: "contain" }}
        />
      </View>

      <ThemedText
        style={{
          fontFamily: "Poppins-Regular",
          fontSize: FontSizes.xxs,
          textAlign: "center",
          color: textColor,
        }}
      >
        {it.status === "claimed"
          ? "Claimed"
          : it.status === "missed"
          ? "Missed"
          : it.label}
      </ThemedText>
    </ThemedView>
  );
}
