import React, {
  forwardRef,
  useImperativeHandle,
  useEffect,
  useRef,
} from "react";
import { View } from "react-native";
import Spacer from "../themedui/Spacer";
import ThemedCard from "../themedui/ThemedCard";
import { useThemeColors } from "../../context/useThemeColors";
import { useEyeVisibility } from "../eyeToggle/context/eyeToggleContext";
import { UsePasscodeHandler } from "./hooks/UsePasscodeHandler";
import usePinAnimations from "./hooks/usePinAnimations";
import PinGrid from "./components/PinGrid";
import PasscodeHeader from "./components/PasscodeHeader";
import PasscodeFooter from "./components/PasscodeFooter";
import styles from "./styles/PasscodeStyles";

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
      eyeToggleGroup = "both", //"A" | "B" | "both"
      passLabelTheme = "themedText",
      onResendPress,
      shouldStartCounter,
      showResend,
      showOtpCounter = false,
      otpSeconds = 60,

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

    // animation hooks for both grids
    const pinAnim = usePinAnimations(pinLength);
    const confirmAnim = usePinAnimations(pinLength);

    const theme = useThemeColors();
    const { isVisible } = useEyeVisibility();

    // refs for items if you need them later (kept for parity)
    const pinRefs = useRef([]);
    const confirmRefs = useRef([]);

    // expose imperative functions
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

    // animate when arrays change
    useEffect(() => {
      pinAnim.animateOnChange(pin);
    }, [pin]);

    useEffect(() => {
      confirmAnim.animateOnChange(confirmPin);
    }, [confirmPin]);

    const onCellPress = (group, idx) => {
      setActiveGroup(group);
      const current = group === "pin" ? pin : confirmPin;
      const nextIndex = current.findIndex((d) => d === "");
      setActiveIndex(nextIndex !== -1 ? nextIndex : pinLength - 1);
      keypadRef?.current?.show?.();
    };

    const showToggleButtonForPin =
      showToggleEye && (eyeToggleGroup === "both" || eyeToggleGroup === "A");
    const showToggleButtonForConfirm =
      showToggleEye && (eyeToggleGroup === "both" || eyeToggleGroup === "B");

    const applyVisibilityToPin = showToggleButtonForPin;
    const applyVisibilityToConfirm =
      showToggleButtonForConfirm || eyeToggleGroup === "A";

    return (
      <ThemedCard style={styles.inputSection}>
        <View style={styles.pinSection}>
          <PasscodeHeader
            passLabel={passLabel}
            passLabelTheme={passLabelTheme}
            showToggleEye={showToggleButtonForPin}
            theme={theme}
          />
          <Spacer height={10} />
          <PinGrid
            values={pin}
            scales={pinAnim.getScales()}
            refs={pinRefs}
            onCellPress={onCellPress}
            groupName="pin"
            activeGroup={activeGroup}
            activeIndex={activeIndex}
            showDigit={showDigit}
            showToggleEye={applyVisibilityToPin}
            isVisibleFn={isVisible}
            theme={theme}
            styles={styles}
          />
        </View>

        {groupMode === "AB" && (
          <>
            <Spacer height={10} />
            <View style={styles.pinSection}>
              <PasscodeHeader
                passLabel={confirmPassLabel}
                passLabelTheme={passLabelTheme}
                showToggleEye={showToggleButtonForConfirm}
                theme={theme}
              />
              <Spacer height={8} />
              <PinGrid
                values={confirmPin}
                scales={confirmAnim.getScales()}
                refs={confirmRefs}
                onCellPress={onCellPress}
                groupName="confirm"
                activeGroup={activeGroup}
                activeIndex={activeIndex}
                showDigit={showDigit}
                showToggleEye={applyVisibilityToConfirm}
                isVisibleFn={isVisible}
                theme={theme}
                styles={styles}
              />
            </View>
          </>
        )}

        <PasscodeFooter
          onForgotPress={onForgotPress}
          showForgotLink={showForgotLink}
          errorMessage={errorMessage}
          successMessage={successMessage}
          onResendPress={onResendPress}
          shouldStartCounter={shouldStartCounter}
          showResend={showResend}
          showOtpCounter={showOtpCounter}
          styles={styles}
          otpSeconds={otpSeconds}
        />
      </ThemedCard>
    );
  }
);

export default PasscodeInput;
