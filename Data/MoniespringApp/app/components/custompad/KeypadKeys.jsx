import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics"; // <--- ADD THIS
import { useThemeColors } from "../../context/useThemeColors";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";

const KEYPAD_BUTTONS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
  "delete",
];

export default function KeypadKeys({ onKeyPress, onDelete }) {
  const theme = useThemeColors();

  return (
    <View style={styles.grid}>
      {KEYPAD_BUTTONS.map((val, idx) => {
        const isZero = val === "0";
        const isDelete = val === "delete";

        return (
          <Pressable
            key={idx}
            onPressIn={() => {
             
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

              if (isDelete) onDelete?.();
              else onKeyPress?.(val);
            }}
            style={({ pressed }) => [
              styles.key,
              isZero && styles.zeroKey,
              { backgroundColor: pressed ? theme.ripple : theme.bgPrimary },
            ]}
          >
            {isDelete ? (
              <Feather
                name="delete"
                color={theme.text}
                style={styles.keyText}
              />
            ) : (
              <Text style={[styles.keyText, { color: theme.text }]}>{val}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: spacing.pH4,
  },
  key: {
    width: "32.6%",
    height: 52,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 5,
  },
  zeroKey: {
    width: "65%",
  },
  keyText: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Regular",
  },
});
