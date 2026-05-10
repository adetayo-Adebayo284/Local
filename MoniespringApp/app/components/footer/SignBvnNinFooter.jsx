// SignBvnNinFooter.jsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../../constants/Colors";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";
import FontSizes from "../../constants/FontSize";

function SignBvnNinFooter({ title = "", onPress, disabled = false }) {
  const theme = useThemeColors();

  return (
    <View style={styles.footer}>
      <ThemedText style={styles.title}>{title}</ThemedText>
      <TouchableOpacity
        activeOpacity={disabled ? 1 : 0.7}
        onPress={disabled ? null : onPress}
        style={[styles.button, { backgroundColor: theme.bgSecondary }]}
      >
        <Text style={styles.buttonText}>Click here</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 14,
  },
  title: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  button: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  buttonText: {
    color: Colors.primary,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Bold",
  },
});

export default SignBvnNinFooter;
