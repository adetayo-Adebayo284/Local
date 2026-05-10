import { View, Text, StyleSheet, Pressable } from "react-native";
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
      <ThemedText style={styles.text}>
        Forgot PIN?
        <Text>
          <Pressable onPress={onPress}>
            <Text style={styles.link}> Click here</Text>
          </Pressable>
        </Text>
      </ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-end",
    marginTop: 12,
  },
  text: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  link: {
    color: Colors.primary,
    paddingLeft: 5,
    fontFamily: "Poppins-Regular",
    lineHeight: FontSizes.xs * 1.2,
    paddingRight: 15,
  },
});

export default ForgotLink;
