import React from "react";
import { View, Text, StyleSheet } from "react-native";
import FontSizes from "../../constants/FontSize";

const PasscodeError = ({
  message = "",
  visible = false,
  backgroundColor = "",
  textColor = "",
  containerStyle = {},
  textStyle = {},
}) => {
  if (!visible) return null;

  return (
    <View style={[styles.container, { backgroundColor }, containerStyle]}>
      <Text style={[styles.text, { color: textColor }, textStyle]}>
        {message}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 5,
    padding: 8,
  },
  text: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    textAlign: "left",
  },
});

export default PasscodeError;
