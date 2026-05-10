import { View, Text, StyleSheet } from "react-native";
import FontSizes from "../../constants/FontSize";
import ThemedText from "../themedui/ThemedText";
import { Colors } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import React from "react";

const ForgotLink = ({ onPress, visible = true }) => {
  const theme = useThemeColors();

  if (!visible) return null;

  return (
    <View style={styles.container}>
      <ThemedText
        style={styles.text}
        allowFontScaling={false}
        includeFontPadding={false}
      >
        Forgot PIN?
        <Text onPress={onPress} style={styles.link} allowFontScaling={false}>
          {" "}
          Click here
        </Text>
      </ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-end",
    marginTop: 5,
  },
  text: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  link: {
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
    includeFontPadding: false,
  },
});

export default ForgotLink;
