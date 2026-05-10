import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Image } from "react-native";

const ToastMessage = ({ visible, onHide, message }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const timeout = setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => onHide?.());
      }, 3000);

      return () => clearTimeout(timeout);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.wrapper, { opacity: fadeAnim }]}>
      <View style={styles.toastContainer}>
        <Image
          source={require("../../../assets/images/iconlist/loan_infoF_ic.png")}
          style={styles.iconImage}
          resizeMode="contain"
        />
        <Text style={styles.toastText}>{message}</Text>
      </View>
    </Animated.View>
  );
};

export default ToastMessage;

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none", // ensures background taps go through
  },
  toastContainer: {
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    maxWidth: "80%",
    flexDirection: "column",
    alignItems: "center",
  },
  iconImage: {
    width: 18,
    height: 18,
    marginBottom: 8,
  },
  toastText: {
    color: "#fff",
    fontSize: 13,
    textAlign: "center",
  },
});
