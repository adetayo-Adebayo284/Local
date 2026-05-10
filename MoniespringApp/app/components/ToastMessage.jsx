import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { spacing } from "../utils/responsive/Spacing";
import errorIcon from "../../assets/images/iconlist/loaderlo.png";
import FontSizes from "../constants/FontSize";

const ToastMessage = ({ visible, message }) => {
  if (!visible) return null;

  return (
    <View style={styles.toast}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <Image source={errorIcon} style={styles.icon} resizeMode="contain" />
        </View>
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    bottom: 200,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingVertical: spacing.pV10,
    paddingHorizontal: spacing.pH16,
    borderRadius: 20,
    zIndex: 9,
    maxWidth: "85%",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  icon: {
    width: 20,
    height: 20,
  },
  text: {
    color: "#fff",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    flexShrink: 1,
  },
});

export default ToastMessage;
