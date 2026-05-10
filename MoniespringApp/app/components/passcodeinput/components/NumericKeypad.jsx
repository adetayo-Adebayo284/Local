import React from "react";
import { View, TouchableOpacity } from "react-native";
import ThemedText from "../../themedui/ThemedText";
import KeyButton from "./KeyButton";
import IconKeyButton from "./IconKeyButton";
import styles from "../styles/PasscodeStyles";
import Spacer from "../../themedui/Spacer";

export default function NumericKeypad({
  onDigitPress,
  onBackspacePress,
  onBiometricPress,
  biometricIcon,
  backspaceIcon,
  keySize = 55,
  keyFontSize = 22,
  keypadStyle,
  showForgot = true,
  onForgotPress,
  pinLength = 0, // must be passed from parent (code.length)
  showBiometric = true, // toggle biometric icon on/off
  hideBackspaceWhenEmpty = true, // if true and pinLength === 0, hide backspace
  removeBackspaceSpace = false, // if true and hiding, remove the space entirely (may shift layout)
  footerLabel = "",
  kepadSpacer = 0,
}) {
  const defaultPadStyle = {
    width: "90%",
    aspectRatio: 0.8,
    alignSelf: "center",
    maxWidth: 300,
  };

  const rows = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
  ];

  const showBackspace = !(hideBackspaceWhenEmpty && pinLength === 0);

  // helper sized placeholder so layout doesn't jump
  const KeyPlaceholder = () => (
    <View style={{ width: keySize, height: keySize }} />
  );

  return (
    <>
      <Spacer height={kepadSpacer} />
      <View style={[styles.pad, defaultPadStyle, keypadStyle]}>
        {rows.map((row, rIdx) => (
          <View key={rIdx} style={styles.row}>
            {row.map((n) => (
              <KeyButton
                key={n}
                label={n}
                onPressIn={(val) => onDigitPress?.(val)}
                size={keySize}
                fontSize={keyFontSize}
              />
            ))}
          </View>
        ))}

        <View style={styles.row}>
          {/* Biometric button or placeholder */}
          {showBiometric ? (
            <IconKeyButton
              onPress={() => onBiometricPress?.()}
              size={keySize}
              accessibilityLabel="biometric"
            >
              {biometricIcon ?? null}
            </IconKeyButton>
          ) : (
            // preserve space so layout stays identical
            <KeyPlaceholder />
          )}

          <KeyButton
            label={0}
            onPressIn={(val) => onDigitPress?.(val)}
            size={keySize}
            fontSize={keyFontSize}
          />

          {showBackspace ? (
            <IconKeyButton
              onPress={() => onBackspacePress?.()}
              size={keySize}
              accessibilityLabel="backspace"
            >
              {backspaceIcon ?? null}
            </IconKeyButton>
          ) : removeBackspaceSpace ? null : (
            <KeyPlaceholder />
          )}
        </View>

        {showForgot && (
          <TouchableOpacity onPress={onForgotPress} style={styles.forgotBtn}>
            <ThemedText style={styles.fgttx}>{footerLabel}</ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </>
  );
}
