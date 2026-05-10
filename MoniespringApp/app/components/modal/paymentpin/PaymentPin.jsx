import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
} from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  Pressable,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  Easing,
} from "react-native";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedView from "../../themedui/ThemedView";
import KeypadKeys from "../../custompad/KeypadKeys";
import Spacer from "../../themedui/Spacer";
import PaymentHeader from "../paymentmodal/PaymentHeader";
import { useThemeColors } from "../../../context/useThemeColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ThemedText from "../../themedui/ThemedText";
import useBackHandler from "../../../hooks/useBackHandler";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const PIN_LENGTH = 4;

const PaymentPin = forwardRef(({ onComplete, onForgot }, ref) => {
  const theme = useThemeColors();
  const isDark = theme.mode === "dark";
  const insets = useSafeAreaInsets();
  const [renderContent, setRenderContent] = useState(false);
  const [pin, setPin] = useState([]);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;

  // Blink animation for the cursor
  useEffect(() => {
    blinkAnim.setValue(1);
    const loopAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    loopAnim.start();
    return () => loopAnim.stop();
  }, [pin.length]);

  useImperativeHandle(ref, () => ({
    show: () => openModal(),
    hide: () => closeModal(),
    reset: () => setPin([]),
  }));

  useBackHandler([
    {
      condition: () => renderContent,
      handler: () => {
        closeModal();
        return true; // 👈 VERY important so Android knows the back was handled
      },
    },
  ]);

  const openModal = () => {
    fadeAnim.setValue(0);
    slideAnim.setValue(SCREEN_HEIGHT);
    requestAnimationFrame(() => setRenderContent(true)); // prevents flash

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 22,
        stiffness: 170,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeModal = () => {
    fadeAnim.stopAnimation();
    slideAnim.stopAnimation();
    setRenderContent(false);
    setPin([]);
  };

  const handleKeyPress = (val) => {
    if (pin.length < PIN_LENGTH) {
      const updated = [...pin, val];
      setPin(updated);
      if (updated.length === PIN_LENGTH) {
        onComplete?.(updated.join(""));
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  if (!renderContent) return null;

  return (
    <Modal
      visible={renderContent}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeModal}
      presentationStyle="overFullScreen"
    >
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={closeModal}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
      </TouchableWithoutFeedback>

      {/* Main Modal */}
      <Animated.View
        style={[
          styles.modal,
          {
            transform: [{ translateY: slideAnim }],
            paddingBottom: insets.bottom + 10,
            backgroundColor: theme.bgSecondary,
          },
        ]}
      >
        {/* Header */}
        <PaymentHeader
          title="Enter payment PIN"
          titleSize={FontSizes.sm}
          onRequestClose={closeModal}
          closeIconStyle={{ top: 10, right: 25 }}
        />
        <Spacer height={20} />

        {/* PIN Boxes */}
        <ThemedCard style={styles.pinRow}>
          {Array.from({ length: PIN_LENGTH }).map((_, idx) => (
            <ThemedView
              key={idx}
              style={[
                styles.pinBox,
                idx === pin.length && styles.activePinBox,
                { backgroundColor: theme.bgPrimary },
              ]}
            >
              {pin[idx] ? (
                <ThemedText style={styles.pinText}>•</ThemedText>
              ) : idx === pin.length ? (
                <Animated.Text
                  key={pin.length}
                  style={[styles.cursor, { opacity: blinkAnim }]}
                >
                  |
                </Animated.Text>
              ) : null}
            </ThemedView>
          ))}
        </ThemedCard>
        <Spacer height={15} />

        {/* Forgot PIN */}
        <Pressable
          onPress={onForgot}
          android_ripple={{
            color: theme?.ripple || Colors.gray,
            borderless: false,
            radius: 70,
          }}
        >
          <Text style={styles.forgotText}>Forgot Payment PIN?</Text>
        </Pressable>
        <Spacer height={15} />

        {/* Keypad */}
        <KeypadKeys onKeyPress={handleKeyPress} onDelete={handleDelete} />
      </Animated.View>
    </Modal>
  );
});

export default PaymentPin;

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modal: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,

    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  pinRow: {
    flexDirection: "row",
    justifyContent: "center",
  },
  pinBox: {
    width: 45,
    height: 45,
    marginHorizontal: 5,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  activePinBox: {
    borderColor: Colors.primary,
    borderWidth: 1,
    borderRadius: 8,
  },
  pinText: {
    fontSize: FontSizes.xmmm,
    fontFamily: "Poppins-Regular",
  },
  cursor: {
    fontSize: FontSizes.xl,
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
  },
  forgotText: {
    color: Colors.primary,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
});
