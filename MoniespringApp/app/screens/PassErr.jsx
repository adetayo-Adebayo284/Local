import React, { useEffect, useRef, useState } from "react";
import { Animated, Text, StyleSheet } from "react-native";
import { Colors } from "../constants/Colors";
import FontSizes from "../constants/FontSize";

/**
 * PassErr
 * Props:
 *  - visible?: boolean
 *  - errorMessage?: string
 *  - successMessage?: string
 *  - containerStyle?: object (optional)
 *  - textStyle?: object (optional)
 *
 */

const SUCCESS_TEXT = Colors.sucess;
const ERROR_TEXT = Colors.failed;

const PassErr = ({
  visible,
  errorMessage = "",
  successMessage = "",
  containerStyle = {},
  textStyle = {},
}) => {
  const inferredVisible = !!errorMessage || !!successMessage;
  const isVisible = typeof visible === "boolean" ? visible : inferredVisible;

  const message = errorMessage || successMessage || "";

  // deterministic text color (no external imports)
  const computedTextColor = successMessage ? SUCCESS_TEXT : ERROR_TEXT;

  const animation = useRef(new Animated.Value(isVisible ? 1 : 0)).current;
  const [shouldRender, setShouldRender] = useState(isVisible);

  useEffect(() => {
    if (isVisible) {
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
  }, [isVisible, animation]);

  if (!shouldRender) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ scaleY: animation }] },
        containerStyle,
      ]}
    >
      <Text style={[styles.text, { color: computedTextColor }, textStyle]}>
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

export default PassErr;
