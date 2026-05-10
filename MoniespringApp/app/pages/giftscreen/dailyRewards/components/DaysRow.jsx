// components/DailyRewards/DaysRow.jsx
import React from "react";
import { View } from "react-native";
import DayTile from "./DayTile";

/**
 * DaysRow
 *
 * props:
 *  - rowItems: array of items for this row
 *  - startIndex: overall start index for the row (used to compute overallIndex)
 *  - tileWidth: default tile width
 *  - remainingWidth: width used for special tile in second row (same logic as original)
 *  - gap: gap between tiles
 *  - isSecondRow: boolean (if true, apply the remainingWidth rule used in original)
 */
export default function DaysRow({
  rowItems = [],
  startIndex = 0,
  tileWidth,
  remainingWidth,
  gap = 10,
  isSecondRow = false,
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
      {rowItems.map((it, i) => {
        const overallIndex = startIndex + i;
        const isLast = overallIndex === 6;
        const circleSize = isLast ? 28 : 25;
        const imageSize = isLast ? 35 : 20;
        const widthForThis =
          isSecondRow && i === 1 ? remainingWidth : tileWidth;

        return (
          <View
            key={it.id}
            style={{ marginRight: i === rowItems.length - 1 ? 0 : gap }}
          >
            <DayTile
              it={it}
              overallIndex={overallIndex}
              circleSize={circleSize}
              imageSize={imageSize}
              tileWidth={widthForThis}
            />
          </View>
        );
      })}
    </View>
  );
}
