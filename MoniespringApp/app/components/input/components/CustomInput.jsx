import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { CircleIc, CircleIcLight } from "../../icons/globalicons/Globalicons";
import { Colors } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";
export default function CustomInput({
  length = 6,
  visible = true,
  value = "",
}) {
  const theme = useThemeColors();
  const chars = (value ?? "").slice(0, length).split("");

  return (
    <View style={[styles.rowContainer]}>
      {Array.from({ length }).map((_, i) => {
        const ch = chars[i];
        return (
          <View key={i} style={styles.slot}>
            {ch ? (
              visible ? (
                <Text style={styles.number}>{ch}</Text>
              ) : (
                <CircleIc size={16} color={Colors.primary} />
              )
            ) : (
              <CircleIcLight size={8} color={theme.text} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: "row",
    columnGap: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  slot: {
    width: 28,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  number: {
    fontSize: 30,
    fontWeight: "600",
    color: "#111",
    textAlign: "center",
  },
});
