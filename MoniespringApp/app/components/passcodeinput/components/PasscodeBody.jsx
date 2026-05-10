// PasscodeBody.jsx
import React from "react";
import { View } from "react-native";
import PinDotsRow from "./PinDotsRow";
import NumericKeypad from "./NumericKeypad";
import Spacer from "../../themedui/Spacer";
import PassErr from "../../../screens/PassErr";
import ThemedGray from "../../themedui/ThemedGray";
import styles from "../styles/PasscodeStyles";

/**
 * PasscodeBody
 *
 * Props:
 *  - code, onDigitPress, onDeletePress, onBiometricPress, biometricIcon, backspaceIcon
 *  - keySize, keyFontSize
 *  - showForgot, onForgotPress
 *  - showViewErr (bool)        -> whether to reserve fixed error area (default true)
 *  - passErrProps (object)     -> forwarded to <PassErr /> (errorMessage, successMessage, visible, containerStyle, textStyle)
 *  - keypadStyle (object)      -> forwarded to <NumericKeypad />
 */

export default function PasscodeBody({
  code,
  codeLength = 6,
  onDigitPress,
  onDeletePress,
  onBiometricPress,
  biometricIcon,
  backspaceIcon,
  keySize,
  keyFontSize,
  showForgot = true,
  onForgotPress,
  showViewErr = true,
  passErrProps = {},
  keypadStyle,
  passLabel = "",
  footerLabel = "",
  showBiometric = true,
  hideBackspaceWhenEmpty = true,
  removeBackspaceSpace = false,
}) {
  const ERROR_AREA_HEIGHT = 26;

  return (
    <>
      <ThemedGray style={styles.enterPinTxt}>{passLabel}</ThemedGray>
      <Spacer height={15} />

      <PinDotsRow code={code} length={codeLength} dotSize={18} />
      <Spacer height={10} />

      {showViewErr ? (
        <View
          style={{
            height: ERROR_AREA_HEIGHT,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <PassErr
            {...passErrProps}
            containerStyle={[
              { position: "relative" },
              passErrProps.containerStyle,
            ]}
            textStyle={[{ textAlign: "center" }, passErrProps.textStyle]}
          />
        </View>
      ) : passErrProps &&
        (passErrProps.errorMessage ||
          passErrProps.successMessage ||
          passErrProps.visible) ? (
        <PassErr {...passErrProps} />
      ) : null}

      <Spacer height={10} />

      <NumericKeypad
        onDigitPress={onDigitPress}
        onBackspacePress={onDeletePress}
        onBiometricPress={onBiometricPress}
        keypadStyle={keypadStyle}
        biometricIcon={biometricIcon}
        backspaceIcon={backspaceIcon}
        keySize={keySize}
        keyFontSize={keyFontSize}
        showForgot={showForgot}
        onForgotPress={onForgotPress}
        pinLength={codeLength}
        showBiometric={showBiometric}
        hideBackspaceWhenEmpty={hideBackspaceWhenEmpty}
        removeBackspaceSpace={removeBackspaceSpace}
        footerLabel={footerLabel}
        codeLength={codeLength}
      />
    </>
 

);
}
