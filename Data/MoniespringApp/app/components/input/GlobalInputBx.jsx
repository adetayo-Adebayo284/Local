import React, { useState, useEffect, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { View, StyleSheet, Text, Keyboard, AppState } from "react-native";
import { Colors } from "../../constants/Colors";
import {
  useAutoFocus,
  useKeyboardBlur,
  useAppStateBlur,
  useInputFormatter,
} from "./hooks/useGlobalInput";
import { spacing } from "../../utils/responsive/Spacing";
import { useThemeColors } from "../../context/useThemeColors";
import InputFieldContainer from "./components/InputContainer";
import PasscodeError from "../passwordsInput/PasscodeError";
import OtpCounter from "../otp/OtpCounter";
import Spacer from "../themedui/Spacer";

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
  showIconComp = false,
  allowAllCharacters = false,
  flagIconComponent,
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
  maxLength = undefined,
  showDrp = false,
  formatAsPhone = false,
  showOtp = false,
  editable = true,
  shouldStart = false,
  imagePress = false,
  padding = spacing.pH10,
  showBeneficiaryIcon = false,
  beneficiaryIconComponent,
  beneficiaryIconSource,
  onSubmitEditing = undefined,
  returnKeyType = "done",
  blurOnSubmit = true,
  multiline = false,
  beneficiaryPress = () => {},
  imageOnPress = () => {},

  onResend = () => {},
}) => {
  const theme = useThemeColors();
  const [isActive, setIsActive] = useState(false);
  const inputRef = useRef(null);
  const appState = useRef(AppState.currentState);
  const [isFocused, setIsFocused] = useState(false);
  useAutoFocus(inputRef, autoFocus);
  useKeyboardBlur(inputRef, setIsFocused);
  useAppStateBlur(setIsActive);

  const handleTextChange = useInputFormatter(onChangeText, {
    keyboardType,
    formatAsPhone,
    allowAllCharacters,
  });

  useEffect(() => {
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      inputRef.current?.blur();
      setIsFocused(false);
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
      <InputFieldContainer
        ref={inputRef}
        theme={theme}
        styles={styles}
        isActive={isActive}
        value={value}
        onChangeText={onChangeText}
        handleTextChange={handleTextChange}
        editable={editable}
        placeholder={placeholder}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        autoComplete={autoComplete}
        maxLength={maxLength}
        showFlag={showFlag || showIconComp}
        showIconComp={showIconComp}
        imagePress={imagePress}
        imageOnPress={imageOnPress}
        flagIconComponent={flagIconComponent}
        flagImage={flagImage}
        flagWidth={flagWidth}
        flagHeight={flagHeight}
        showDrp={showDrp}
        showCountryCode={showCountryCode}
        countryCode={countryCode}
        showDivider={showDivider}
        showBeneficiaryIcon={showBeneficiaryIcon}
        beneficiaryPress={beneficiaryPress}
        beneficiaryIconComponent={beneficiaryIconComponent}
        beneficiaryIconSource={beneficiaryIconSource}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        blurOnSubmit={blurOnSubmit}
        multiline={multiline}
        onFocus={() => {
          setIsActive(true);
          setIsFocused(true);
        }}
        onBlur={() => {
          setIsActive(false);
          setIsFocused(false);
        }}
      />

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
        <>
          <Spacer height={5} />
          <PasscodeError
            visible={true}
            message={errorMessage}
            backgroundColor={errorBackgroundColor}
            textColor={errorTextColor}
            containerStyle={{ marginTop: 3 }}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputWrap: {
    borderRadius: 10,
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
  dropImage: {
    width: 15,
    height: 15,
  },
  flagRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  divider: {
    width: 1,
    height: 14,
    marginHorizontal: 2,
    backgroundColor: "#9e98b3",
  },
  flag: {
    marginRight: 8,
    borderRadius: 50,
    resizeMode: "contain",
    alignSelf: "center",
  },
  countryCode: {
    fontSize: FontSizes.sm,
    alignSelf: "center",
    marginRight: 2,
  },
  errTextm: {
    color: Colors.warning,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  input: {
    flex: 1,
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    lineHeight: 25,
    caretColor: Colors.primary,
    backgroundColor: "transparent",
    textAlignVertical: "center",
    paddingVertical: 0,
    paddingHorizontal: 0,
    includeFontPadding: false,
    justifyContent: "center",
  },
  PassErr: {
    backgroundColor: Colors.bgErr,
    color: Colors.warning,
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
