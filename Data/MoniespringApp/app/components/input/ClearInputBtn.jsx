import React from "react";
import { Pressable, Image, StyleSheet } from "react-native";

const ClearInputBtn = ({ onPress, containerStyle, iconStyle, iconSource }) => {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.container, containerStyle]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // increase touch area
    >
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
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
});

export default ClearInputBtn;
