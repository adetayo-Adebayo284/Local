import React, {
  useRef,
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { View, Text, StyleSheet, Animated, Pressable } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import KeypadKeys from "./KeypadKeys";
import FontSizes from "../../constants/FontSize";

const CustomKeypad = forwardRef(
  ({ initialVisible = false, staticMode = false, ...props }, ref) => {
    const [visible, setVisible] = useState(initialVisible || staticMode);
    const slideAnim = useRef(new Animated.Value(250)).current;
    const theme = useThemeColors();
    const insets = useSafeAreaInsets();

    useImperativeHandle(ref, () => ({
      show: () => setVisible(true),
      hide: () => setVisible(false),
    }));

    useEffect(() => {
      Animated.timing(slideAnim, {
        toValue: visible ? 0 : 250,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [visible]);

    if (!visible) return null;

    return (
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ translateY: slideAnim }],
              backgroundColor: theme.bgSecondary,
              paddingBottom: insets.bottom + 10,
            },
          ]}
        >
          {/* Show Close only if NOT in staticMode */}
          {!staticMode && (
            <View style={styles.header}>
              <Pressable onPress={() => setVisible(false)}>
                <Text style={styles.doneText}>Close</Text>
              </Pressable>
            </View>
          )}

          <KeypadKeys onKeyPress={props.onKeyPress} onDelete={props.onDelete} />
        </Animated.View>
      </View>
    );
  }
);

export default CustomKeypad;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    maxHeight: 300,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 5,
    alignItems: "flex-end",
  },
  doneText: {
    color: Colors.primary,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    paddingBottom: 7,
  },
});
