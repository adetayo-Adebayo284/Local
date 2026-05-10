import React from "react";
import { View, Text, StyleSheet, Image, Dimensions } from "react-native";
import Toast from "react-native-toast-message";
import errorIcon from "../../../assets/images/iconlist/loaderlo.png";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";

const { height } = Dimensions.get("window");

export const toastConfig = {
  customToast: ({ text1, props = {} }) => {
    const { showIcon = true, icon = errorIcon, maxWidth = "80%" } = props;

    return (
      <View style={[styles.toast, { maxWidth }]}>
        <View style={styles.content}>
          {showIcon && (
            <View style={styles.iconWrap}>
              <Image source={icon} style={styles.icon} resizeMode="contain" />
            </View>
          )}
          <Text style={styles.text}>{text1}</Text>
        </View>
      </View>
    );
  },
};

const originalShow = Toast.show;
Toast.show = (options) => {
  const safeOptions = {
    visibilityTime: 1500,
    ...options,
  };
  originalShow(safeOptions);
};

const styles = StyleSheet.create({
  toast: {
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingVertical: spacing.pV10,
    paddingHorizontal: spacing.pH16,
    borderRadius: 20,
    maxWidth: "80%",
    alignSelf: "center",
    position: "absolute",
    top: height - 150,
    pointerEvents: "none",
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
    width: 25,
    height: 25,
  },
  text: {
    color: "#fff",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    flexShrink: 1,
  },
});

export default Toast;
