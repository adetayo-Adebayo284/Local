
import React, { useEffect, useRef, useState } from "react";
import { Text, Animated, StyleSheet, Pressable, Image } from "react-native";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import { AmountFormat } from "../../amountbox/utils/PhoneUtils";
import { spacing } from "../../../utils/responsive/Spacing";

const defaultCloseIcon = require("../../../../assets/images/iconlist/input_clear.png");

const PaymentHeader = ({
  title = "Payment Summary",
  titleSize = FontSizes.xm,
  onRequestClose,
  showCloseIcon = true,
  closeIcon,
  closeIconStyle,
  showFinalAmount = true,
  finalAmount = null,
  purchaseAmount = null,
  usespringCash = false,
  theme,
  style,
}) => {
  const closeIconSource = closeIcon ?? defaultCloseIcon;
  const [showSpringCash, setShowSpringCash] = useState(usespringCash);
  const cashbackOpacity = useRef(new Animated.Value(0)).current;
  const cashbackTranslateY = useRef(new Animated.Value(-5)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSpringCash(usespringCash);
    }, 1500);

    return () => clearTimeout(timer);
  }, [usespringCash]);

  useEffect(() => {
    if (showSpringCash) {
      Animated.parallel([
        Animated.timing(cashbackOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(cashbackTranslateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(cashbackOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(cashbackTranslateY, {
          toValue: -5,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showSpringCash]);

  return (
    <ThemedCard style={[styles.header, style]}>
      {title ? (
        <ThemedText style={[styles.headerTitle, { fontSize: titleSize }]}>
          {title}
        </ThemedText>
      ) : null}

      {showFinalAmount && (
        <Text style={styles.amount}>
          ₦{AmountFormat(finalAmount ?? purchaseAmount ?? 0)}
        </Text>
      )}

      {showSpringCash &&
        purchaseAmount != null &&
        finalAmount !== purchaseAmount && (
          <Animated.View
            style={{
              opacity: cashbackOpacity,
              transform: [{ translateY: cashbackTranslateY }],
            }}
          >
            <ThemedGray style={styles.cashbackdeduct}>
              ₦{AmountFormat(purchaseAmount)}
            </ThemedGray>
          </Animated.View>
        )}

      {onRequestClose && showCloseIcon && (
        <Pressable
          onPress={onRequestClose}
          style={[styles.closeButton, closeIconStyle]}
          android_ripple={{
            color: theme?.ripple,
            borderless: false,
            radius: 300,
          }}
        >
          <Image source={closeIconSource} style={styles.closeIcon} />
        </Pressable>
      )}
    </ThemedCard>
  );
};

export default PaymentHeader;

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Regular",
  },
  amount: {
    fontSize: FontSizes.mdmd,
    fontFamily: "Poppins-Medium",
    color: Colors.primary,
  },
  cashbackdeduct: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.md,
    textDecorationLine: "line-through",
  },
  closeButton: {
    position: "absolute",
    right: 0,
    top: 0,

    padding: spacing.pH4,
  },
  closeIcon: {
    width: spacing.pH18,
    height: spacing.pH18,
    resizeMode: "contain",
    tintColor: Colors.gray,
  },
});
