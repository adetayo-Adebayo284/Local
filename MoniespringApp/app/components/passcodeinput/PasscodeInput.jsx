import React from "react";
import { Dimensions, View, Pressable, Image, Platform } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import {
  BackspaceIc,
  FingerSmallIc,
  FaceIdIc,
} from "../icons/globalicons/ExtraIcons";
import ThemedView from "../themedui/ThemedView";
import Spacer from "../themedui/Spacer";
import PasscodeBody from "./components/PasscodeBody";
import usePasscodeInputHandler from "./hooks/usePasscodeInputHandler";
import styles from "./styles/PasscodeStyles";

const { width: screenWidth } = Dimensions.get("window");

export default function PasscodeInput({
  codeLength = 6,
  onValidate,
  onSuccess,
  onError,
  showForgot = true,
  onForgotPress = () => console.log("forgot pressed"),
  passLabel = "Enter PIN to login",
  footerLabel = "Forgot passcode",
  passcodeSpacer = 80,
  showBiometric = true,
  passErrProps = {},
  showViewErr = true,

  iconSource,
  onIconPress = () => {},
  iconSize = 28,
  onBiometricPress,
}) {
  const theme = useThemeColors();

  const PAD_WIDTH = Math.floor(screenWidth * 0.85);
  const KEY_SIZE = Math.min(65, Math.floor((PAD_WIDTH - 25) / 3));
  const KEY_FONT = 32;

  const {
    pinCode,
    onNumberPress,
    onBackspace,
    animations,
    errorMessage: handlerError,
    warningMessage: handlerWarning,
    successMessage: handlerSuccess,
  } = usePasscodeInputHandler({
    codeLength,
    onValidate,
    onSuccess,
    onError,
    clearDelay: 1200,
  });

  const mergedPassErrProps = {
    errorMessage: passErrProps?.errorMessage ?? handlerError ?? undefined,
    warningMessage: passErrProps?.warningMessage ?? handlerWarning ?? undefined,
    successMessage: passErrProps?.successMessage ?? handlerSuccess ?? undefined,
    ...Object.fromEntries(
      Object.entries(passErrProps || {}).filter(
        ([k]) =>
          !["errorMessage", "warningMessage", "successMessage"].includes(k)
      )
    ),
  };

  // ======= PLATFORM-BASED BIOMETRIC ICON =======
  const platformBiometricIcon =
    Platform.OS === "ios" ? <FaceIdIc /> : <FingerSmallIc />;

  return (
    <ThemedView
      style={[styles.container, { backgroundColor: theme.bgSecondary }]}
    >
      {iconSource && (
        <Pressable
          onPress={onIconPress}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            padding: 15,
            zIndex: 1,
          }}
          hitSlop={10}
        >
          <Image
            source={iconSource}
            style={{
              width: iconSize,
              height: iconSize,
              resizeMode: "contain",
              tintColor: theme.textPrimary,
            }}
          />
        </Pressable>
      )}

      <Spacer height={passcodeSpacer} />

      <PasscodeBody
        code={pinCode}
        codeLength={codeLength}
        onDigitPress={onNumberPress}
        onDeletePress={onBackspace}
        showBiometric={showBiometric}
        biometricIcon={platformBiometricIcon}
        onBiometricPress={onBiometricPress}
        backspaceIcon={<BackspaceIc />}
        keySize={KEY_SIZE}
        keyFontSize={KEY_FONT}
        showForgot={showForgot}
        onForgotPress={onForgotPress}
        passLabel={passLabel}
        footerLabel={footerLabel}
        passErrProps={mergedPassErrProps}
        showViewErr={showViewErr}
      />
    </ThemedView>
  );
}
