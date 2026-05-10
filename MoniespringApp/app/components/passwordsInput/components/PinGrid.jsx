import React from "react";
import { View } from "react-native";
import ThemedCard from "../../themedui/ThemedCard";
import PinCell from "./PinCell";

/**
 * PinGrid renders ThemedCard + row of PinCell
 * props:
 * - values: array of digits
 * - scales: array of Animated.Value
 * - refs: ref list to assign (optional)
 * - onCellPress(idx)
 * - groupName: "pin" | "confirm"
 * - activeGroup, activeIndex
 * - theme, styles  <-- NOTE: using `styles` (plural)
 */
export default function PinGrid({
  values,
  scales,
  refs,
  onCellPress,
  groupName,
  activeGroup,
  activeIndex,
  showDigit,
  showToggleEye,
  isVisibleFn,
  theme,
  styles, 
}) {
  return (
    <ThemedCard style={styles.pinBoxWrapper}>
      <View style={styles.pinBox}>
        {values.map((digit, idx) => {
          const filled = digit !== undefined && digit !== "" && digit !== null;
          const active = activeGroup === groupName && idx === activeIndex;
          return (
            <PinCell
              key={idx}
              idx={idx}
              digit={digit}
              scale={scales[idx]}
              filled={filled}
              showDigit={showDigit}
              showToggleEye={showToggleEye}
              isVisibleFn={isVisibleFn}
              onPress={() => {
                if (refs) refs.current[idx] = true;
                onCellPress(groupName, idx);
              }}
              styles={styles} 
              active={active}
              theme={theme}
            />
          );
        })}
      </View>
    </ThemedCard>
  );
}
