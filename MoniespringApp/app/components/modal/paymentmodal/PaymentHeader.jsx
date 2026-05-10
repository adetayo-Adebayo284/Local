// components/modals/PaymentModal/PaymentHeader.jsx

import React, { useEffect, useRef } from "react";
import { Text, Image, Pressable, Animated } from "react-native";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import { spacing } from "../../../utils/responsive/Spacing";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";

const defaultCloseIcon = require("../../../../assets/images/iconlist/input_clear.png");

const PaymentHeader = ({
  title = "Payment",
  titleSize = FontSizes.xmm,
  finalAmount = null,
  purchaseAmount = null,
  usecashback = false,
  onRequestClose,
  theme,
  closeIcon,
  closeIconStyle,
}) => {
  const closeIconSource = closeIcon ?? defaultCloseIcon;
  const cashbackOpacity = useRef(new Animated.Value(0)).current;
  const cashbackTranslateY = useRef(new Animated.Value(-5)).current;

  useEffect(() => {
    if (usecashback) {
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
  }, [usecashback]);

  return (
    <ThemedCard style={styles.header}>
      {title ? (
        <ThemedText style={[styles.headerTitle, { fontSize: titleSize }]}>
          {title}
        </ThemedText>
      ) : null}

      {purchaseAmount !== null &&
        (usecashback && finalAmount !== null ? (
          <>
            <Text style={styles.amount}>₦{finalAmount}</Text>

            <Animated.View
              style={{
                opacity: cashbackOpacity,
                transform: [{ translateY: cashbackTranslateY }],
              }}
            >
              <ThemedGray style={styles.cashbackdeduct}>
                ₦{purchaseAmount}
              </ThemedGray>
            </Animated.View>
          </>
        ) : (
          <Text style={styles.amount}>₦{purchaseAmount}</Text>
        ))}

      {onRequestClose && (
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

const styles = {
  header: {
    alignItems: "center",
    paddingTop: spacing.pV10,
  },
  headerTitle: {
    fontSize: FontSizes.xmm,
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
    top: 12,
    padding: spacing.pH4,
  },
  closeIcon: {
    width: spacing.pH18,
    height: spacing.pH18,
    resizeMode: "contain",
    tintColor: Colors.gray,
  },
};
