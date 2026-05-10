import React, {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Pressable,
  Image,
} from "react-native";

import { useThemeColors } from "../../context/useThemeColors";
import { Colors } from "../../constants/Colors";
import ThemedCard from "../themedui/ThemedCard";
import Spacer from "../themedui/Spacer";
import ForgotLink from "../forgotlink/ForgotLink";
import PasscodeError from "./PasscodeError";
import PassLabel from "./PassLabel";
import { UsePasscodeHandler } from "../../hooks/UsePasscodeHandler";
import FontSizes from "../../constants/FontSize";
import ThemedIcons from "../themedui/ThemedIcons";
import OtpCounter from "../otp/OtpCounter";

export const eyeOpenPath =
  "M12.0003 3C17.3924 3 21.8784 6.87976 22.8189 12C21.8784 17.1202 17.3924 21 12.0003 21C6.60812 21 2.12215 17.1202 1.18164 12C2.12215 6.87976 6.60812 3 12.0003 3ZM12.0003 19C16.2359 19 19.8603 16.052 20.7777 12C19.8603 7.94803 16.2359 5 12.0003 5C7.7646 5 4.14022 7.94803 3.22278 12C4.14022 16.052 7.7646 19 12.0003 19ZM12.0003 16.5C9.51498 16.5 7.50026 14.4853 7.50026 12C7.50026 9.51472 9.51498 7.5 12.0003 7.5C14.4855 7.5 16.5003 9.51472 16.5003 12C16.5003 14.4853 14.4855 16.5 12.0003 16.5ZM12.0003 14.5C13.381 14.5 14.5003 13.3807 14.5003 12C14.5003 10.6193 13.381 9.5 12.0003 9.5C10.6196 9.5 9.50026 10.6193 9.50026 12C9.50026 13.3807 10.6196 14.5 12.0003 14.5Z";
export const eyeCloPath =
  "M9.34268 18.7819L7.41083 18.2642L8.1983 15.3254C7.00919 14.8874 5.91661 14.2498 4.96116 13.4534L2.80783 15.6067L1.39362 14.1925L3.54695 12.0392C2.35581 10.6103 1.52014 8.87466 1.17578 6.96818L3.14386 6.61035C3.90289 10.8126 7.57931 14.0001 12.0002 14.0001C16.4211 14.0001 20.0976 10.8126 20.8566 6.61035L22.8247 6.96818C22.4803 8.87466 21.6446 10.6103 20.4535 12.0392L22.6068 14.1925L21.1926 15.6067L19.0393 13.4534C18.0838 14.2498 16.9912 14.8874 15.8021 15.3254L16.5896 18.2642L14.6578 18.7819L13.87 15.8418C13.2623 15.9459 12.6376 16.0001 12.0002 16.0001C11.3629 16.0001 10.7381 15.9459 10.1305 15.8418L9.34268 18.7819Z";

const PasscodeInput = forwardRef(
  (
    {
      groupMode = "AB",
      pinLength = 6,
      onSingleComplete,
      onMatchChange,
      passLabel = "Set Passcode",
      confirmPassLabel = "Re-Enter Passcode",
      showForgotLink = false,
      onForgotPress = () => {},
      keypadRef,
      showToggleEye = true,
      passLabelTheme = "themedText",
      onResendPress,
      shouldStartCounter,
      showResend,
      showOtpCounter = false,
      showDigit = false,
      validationType = "passcode",
      
    },
    ref
  ) => {
    const {
      pin,
      confirmPin,
      activeGroup,
      activeIndex,
      handleKeypadInput,
      handleDelete,
      errorMessage,
      successMessage,
      setActiveGroup,
      setActiveIndex,
      isPasscodeMatched,
      resetHandler,
    } = UsePasscodeHandler({
      pinLength,
      groupMode,
      onSingleComplete,
      validationType,
      
    });

    useImperativeHandle(ref, () => ({
      hideKeypad: () => {
        keypadRef?.current?.hide?.();
      },
      handleKeyPress: (val) => {
        handleKeypadInput(val);
      },
      handleDelete: () => {
        handleDelete();
      },
      resetInputs: () => {
        resetHandler();
      },
    }));

    useEffect(() => {
      onMatchChange?.(isPasscodeMatched);
    }, [isPasscodeMatched]);

    const [showPin, setShowPin] = useState(false);

    const pinRefs = useRef([]);
    const confirmRefs = useRef([]);

    const theme = useThemeColors();

    const renderInputs = (values, refs, isConfirm = false) => {
      const group = isConfirm ? "confirm" : "pin";
      return (
        <View style={styles.pinBoxWrapper}>
          <View style={styles.pinBox}>
            {values.map((digit, idx) => (
              <Pressable
                key={idx}
                ref={(el) => (refs.current[idx] = el)}
                style={[
                  styles.pinInput,
                  { backgroundColor: theme.bgPrimary },
                  activeGroup === group &&
                    idx === activeIndex &&
                    styles.activePinInput,
                ]}
                onPress={() => {
                  setActiveGroup(group);
                  keypadRef.current?.show();
                }}
              >
                <Text style={{ color: theme.text, fontSize: 20 }}>
                  {digit
                    ? showDigit || (showPin && showToggleEye)
                      ? digit
                      : "•"
                    : ""}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      );
    };

    return (
      <ThemedCard style={styles.inputSection}>
        <View style={styles.pinSection}>
          <View style={styles.pinLabelRow}>
            <PassLabel label={passLabel} themedText={passLabelTheme} />

            {showToggleEye && (
              <Pressable
                onPress={() => setShowPin((prev) => !prev)}
                hitSlop={10}
              >
                <ThemedIcons
                  pathData={showPin ? eyeOpenPath : eyeCloPath}
                  size={18}
                  strokeWidth={0}
                  color={theme.text}
                  style={{ padding: 10 }}
                />
              </Pressable>
            )}
          </View>

          <Spacer height={10} />
          {renderInputs(pin, pinRefs)}
        </View>

        {groupMode === "AB" && (
          <>
            <Spacer height={10} />
            <View style={styles.pinSection}>
              <PassLabel label={confirmPassLabel} themedText={passLabelTheme} />

              <Spacer height={8} />
              {renderInputs(confirmPin, confirmRefs, true)}
            </View>
          </>
        )}
        {showOtpCounter && (
          <OtpCounter
            onResend={onResendPress}
            initialSeconds={60}
            shouldStart={shouldStartCounter}
            showResendButton={showResend}
            visible={true}
          />
        )}

        <Spacer height={10} />
        <ForgotLink onPress={onForgotPress} visible={showForgotLink} />
        <PasscodeError
          visible={!!errorMessage || !!successMessage}
          message={errorMessage || successMessage}
          backgroundColor={
            successMessage
              ? styles.PassSuccess.backgroundColor
              : styles.PassErr.backgroundColor
          }
          textColor={
            successMessage ? styles.PassSuccess.color : styles.PassErr.color
          }
        />
      </ThemedCard>
    );
  }
);

export default PasscodeInput;

const styles = StyleSheet.create({
  inputSection: {
    borderRadius: 10,
    padding: 15,
    width: "100%",
  },
  pinSection: {
    marginBottom: 5,
  },
  pinBoxWrapper: {
    borderWidth: 1,
    borderColor: Colors.gray,
    borderRadius: 10,
    padding: 15,
    justifyContent: "center",
  },
  pinBox: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  pinInput: {
    width: 35,
    height: 35,
    borderRadius: 6,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.lg,
    textAlign: "center",
    lineHeight: 40,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    ...(Platform.OS === "android" && {
      textAlignVertical: "center",
      includeFontPadding: false,
    }),
  },
  eyeIcon: {
    width: 18,
    height: 18,
    resizeMode: "contain",
    padding: 10,
  },
  pinLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  activePinInput: {
    borderColor: Colors.primary,
    borderWidth: 1,
  },
  PassSuccess: {
    color: Colors.sucess,
    backgroundColor: Colors.sucessBg,
  },
  PassErr: {
    backgroundColor: Colors.warning,
    color: "#ffffff",
  },
});
