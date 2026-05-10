// components/custompad/KeypadKeys.jsx
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useThemeColors } from "../../context/useThemeColors";
import FontSizes from "../../constants/FontSize";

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
            activeOpacity={0.6}
            onPress={() => {
              if (isDelete) onDelete?.();
              else onKeyPress?.(val);
            }}
            style={[
              styles.key,
              isZero && styles.zeroKey,
              { backgroundColor: theme.bgPrimary },
            ]}
            android_ripple={{
              color: theme?.ripple || Colors.gray,
              borderless: false,
              radius: 300,
            }}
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
    paddingHorizontal: 15,
  },
  key: {
    width: "33%",
    height: 50,
    borderRadius: 5,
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
