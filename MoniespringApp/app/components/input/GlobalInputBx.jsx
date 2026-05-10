import React, { useState, useEffect, useRef, useContext } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  TextInput,
  Image,
  StyleSheet,
  Text,
  Keyboard,
  AppState,
  Pressable,
} from "react-native";
import { Colors } from "../../constants/Colors";
import ClearInputBtn from "./ClearInputBtn";
import { useThemeColors } from "../../context/useThemeColors";
import PasscodeError from "../passwordsInput/PasscodeError";
import { FormatDisplay } from "../../utils/signup/FormatDisplay";
import OtpCounter from "../otp/OtpCounter";
import Spacer from "../themedui/Spacer";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";

const GlobalInputBx = ({
  placeholder = "Enter value",
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = false,
  value,
  onChangeText,
  autoComplete = "off",
  autoFocus = false,
  showFlag = false,
  flagImage = require("../../../assets/images/country/nigeria.webp"),
  showDivider = true,
  showCountryCode = true,
  countryCode = "+234",
  flagWidth = 25,
  flagHeight = 25,
  errorVisible = false,
  errorMessage = "",
  errorBackgroundColor = "",
  errorTextColor = "",
  maxLength = false,
  formatAsPhone = false,
  showOtp = false,
  editable = true,
  shouldStart = false,
  imagePress = false,
  padding = spacing.pH10,
  showBeneficiaryIcon = false,
  beneficiaryPress = () => {},
  imageOnPress = () => {},

  onResend = () => {},
}) => {
  const theme = useThemeColors();
  const [isActive, setIsActive] = useState(false);
  const inputRef = useRef(null);
  const appState = useRef(AppState.currentState);
  const [isFocused, setIsFocused] = useState(false);

  const handleTextChange = (text) => {
    if (keyboardType === "numeric" || keyboardType === "number-pad") {
      const digitsOnly = text.replace(/[^0-9]/g, "");
      onChangeText(digitsOnly);
    } else if (formatAsPhone) {
      const formatted = FormatDisplay(text);
      onChangeText(formatted);
    } else if (keyboardType === "default") {
      const filtered = text.replace(/[^a-zA-Z0-9@]/g, "");
      onChangeText(filtered);
    } else {
      onChangeText(text);
    }
  };
  useEffect(() => {
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      inputRef.current?.blur(); // blur the input manually
      setIsFocused(false); // update your UI focus state
    });

    return () => hideSub.remove();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (autoFocus) {
        const timeout = setTimeout(() => {
          inputRef.current?.focus();
        }, 250);
        return () => clearTimeout(timeout);
      }
    }, [autoFocus])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        Keyboard.dismiss();
        setIsActive(false);
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, []);

  return (
    <View
      style={[
        styles.inputWrap,
        { backgroundColor: theme.bgSecondary, padding },
      ]}
    >
      <View
        style={[
          styles.inputCont,
          isActive && { borderColor: theme.constColor },
          { backgroundColor: theme.bgPrimary },
        ]}
      >
        {showFlag && (
          <>
            {imagePress ? (
              <Pressable onPress={imageOnPress}>
                <Image
                  source={flagImage}
                  style={[
                    styles.flag,
                    { width: flagWidth, height: flagHeight },
                  ]}
                />
              </Pressable>
            ) : (
              <Image
                source={flagImage}
                style={[styles.flag, { width: flagWidth, height: flagHeight }]}
              />
            )}

            {showCountryCode && (
              <Text style={[styles.countryCode, { color: theme.text }]}>
                {countryCode}
              </Text>
            )}
            {showDivider && <View style={styles.divider}></View>}
          </>
        )}

        <TextInput
          ref={inputRef}
          style={[styles.input, { color: theme.text }]}
          placeholder={placeholder}
          placeholderTextColor="#9e98b3"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          autoComplete={autoComplete}
          value={value}
          onChangeText={handleTextChange}
          onFocus={() => setIsActive(true)}
          onBlur={() => setIsActive(false)}
          maxLength={maxLength || undefined}
          editable={editable}
          selectionColor={theme.constColor}
        />

        {editable && isActive && value?.length > 0 && (
          <ClearInputBtn onPress={() => onChangeText("")} />
        )}

        {/* Beneficiary Icon */}
        {showBeneficiaryIcon && (
          <Pressable
            style={[
              styles.beneficiaryIcon,
              { backgroundColor: theme.bgSecondary },
            ]}
            onPress={beneficiaryPress}
          >
            <Image
              source={require("../../../assets/images/iconlist/pick_contact.png")}
              style={styles.beneficiaryIconIc}
            />
          </Pressable>
        )}
      </View>

      {showOtp && (
        <>
          <OtpCounter
            visible={true}
            onResend={onResend}
            initialSeconds={60}
            shouldStart={shouldStart}
            showResendButton={!shouldStart}
          />
          <Spacer height={5} />
        </>
      )}

      {errorVisible && (
        <PasscodeError
          visible={true}
          message={errorMessage}
          backgroundColor={errorBackgroundColor}
          textColor={errorTextColor}
          containerStyle={{ marginTop: 10 }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputWrap: {
    borderRadius: 15,
    alignSelf: "center",
    width: "100%",
    maxWidth: 400,
  },
  inputCont: {
    borderRadius: 10,
    padding: spacing.pH10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "transparent",
  },
  divider: {
    width: 1,
    height: 18,
    marginHorizontal: 2,
    backgroundColor: "#9e98b3",
  },
  flag: {
    marginRight: 4,
    borderRadius: 10,
    resizeMode: "contain",
    alignSelf: "center",
  },
  countryCode: {
    fontSize: 14,
    alignSelf: "center",
  },
  input: {
    flex: 1,
    fontSize: FontSizes.md,
    lineHeight: 35,
    caretColor: "hsl(202, 75.50%, 60.00%)",
    backgroundColor: "transparent",
    textAlignVertical: "center",
    paddingVertical: 0,
    paddingHorizontal: 0,
    includeFontPadding: false,
    justifyContent: "center",
  },
  PassErr: {
    backgroundColor: Colors.warning,
    color: "#ffffff",
  },
  beneficiaryIcon: {
    padding: 4,
    borderRadius: 25,
    width: 25,
    height: 25,
    marginLeft: 5,
  },
  beneficiaryIconIc: {
    width: 16,
    height: 16,
  },
});

export default GlobalInputBx;
