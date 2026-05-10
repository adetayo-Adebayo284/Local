import { Modal, View, StyleSheet, Animated, Dimensions } from "react-native";
import React, { useEffect, useRef } from "react";

import loaderImage from "../../../assets/images/iconlist/loader.png";

const { width, height } = Dimensions.get("window");

const FetchLoader = ({ visible = false, size = 40 }) => {
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinAnim.stopAnimation();
    }
  }, [visible]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.Image
          source={loaderImage}
          style={{ width: size, height: size, transform: [{ rotate: spin }] }}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default FetchLoader;
