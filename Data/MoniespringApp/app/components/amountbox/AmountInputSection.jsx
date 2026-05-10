import React, { useEffect, useState, useRef } from "react";
import { View, TextInput, StyleSheet, Animated } from "react-native";
import ThemedText from "../themedui/ThemedText";
import ThemedBtn from "../themedui/ThemedBtn";
import FontSizes from "../../constants/FontSize";
import { useThemeColors } from "../../context/useThemeColors";
import ClearInputBtn from "../input/ClearInputBtn";

import { PriceFormat } from "./utils/PhoneUtils";

const AmountInputSection = ({
  onPressPay,
  placeholder = "50-500,000",
  inputValue,
  onChangeInput,
  onClearInput,
  onAnyInteraction,
  animateIn = false,
}) => {
  const theme = useThemeColors();
  const [isValid, setIsValid] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (animateIn) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animateIn]);

  useEffect(() => {
    const numericValue = parseInt(inputValue?.replace(/,/g, ""), 10);
    setIsValid(numericValue >= 50 && numericValue <= 500000);
  }, [inputValue]);

  const handleChangeText = (text) => {
    const numeric = text.replace(/[^0-9]/g, "");
    const formatted = PriceFormat(numeric);
    onChangeInput(formatted);
  };

  const handleClearInput = () => {
    onClearInput?.();
    setIsValid(false);
  };

  const handlePressPay = () => {
    const numericValue = parseInt(inputValue.replace(/,/g, ""), 10);
    onPressPay(numericValue);
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View style={styles.amountInputContainer}>
        <ThemedText style={styles.nairaSymbol}>₦</ThemedText>
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder={placeholder}
          placeholderTextColor="#BFBFBF"
          keyboardType="number-pad"
          maxLength={9}
          value={inputValue}
          onChangeText={handleChangeText}
          onFocus={() => onAnyInteraction?.()}
          selectionColor={theme.constColor}
        />
        {inputValue?.length > 0 && <ClearInputBtn onPress={handleClearInput} />}
        <ThemedBtn
          onPress={handlePressPay}
          width="22%"
          activeOpacity={0.9}
          fontSize={FontSizes.sm}
          title="Pay"
          style={styles.payButton}
          disabled={!isValid}
          paddingVertical={5}
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  amountInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nairaSymbol: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    backgroundColor: "transparent",
  },
  payButton: {
    paddingVertical: 5,
    marginLeft: 10,
  },
});

export default AmountInputSection;
