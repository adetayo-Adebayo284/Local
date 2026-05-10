import React from "react";
import { Pressable, Image, StyleSheet } from "react-native";

const ClearInputBtn = ({ onPress, containerStyle, iconStyle, iconSource }) => {
  return (
    <Pressable onPress={onPress} style={[styles.container, containerStyle]}>
      <Image
        source={
          iconSource ||
          require("../../../assets/images/iconlist/input_clear.png")
        }
        style={[styles.icon, iconStyle]}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    marginHorizontal: 5,
    width: 18,
    height: 18,
    resizeMode: "contain",
  },
});

export default ClearInputBtn;
