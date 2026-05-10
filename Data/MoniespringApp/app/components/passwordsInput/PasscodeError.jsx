import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import FontSizes from "../../constants/FontSize";

const PasscodeError = ({
  message = "",
  visible = false,
  backgroundColor,
  textColor,
  containerStyle = {},
  textStyle = {},
}) => {
  const animation = useRef(new Animated.Value(0)).current;
  const [shouldRender, setShouldRender] = useState(visible);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      Animated.timing(animation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(animation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setShouldRender(false);
      });
    }
  }, [visible]);

  if (!shouldRender) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        backgroundColor ? { backgroundColor } : {},
        { transform: [{ scaleY: animation }] },
        containerStyle,
      ]}
    >
      <Text
        style={[styles.text, textColor ? { color: textColor } : {}, textStyle]}
      >
        {message}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    borderRadius: 5,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  text: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    textAlign: "left",
  },
});

export default PasscodeError;
