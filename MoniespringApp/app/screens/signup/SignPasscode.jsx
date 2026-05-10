import { GlobalStyles } from "../../constants/Colors";
import { BackHandler } from "react-native";
import React, { useState, useRef, useCallback } from "react";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import PasscodeInput from "../../components/passwordsInput/PasscodeInput";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import CustomKeypad from "../../components/custompad/CustomKeypad";
import { useUser } from "../../context/UserContext";
import ErrCardModal from "../../components/modal/ErrCardModal";
import MainLoader from "../../components/loaders/MainLoader";
import StepProgress from "../../components/steps/StepProgress";

import {
  useFocusEffect,
  useNavigation,
  usePreventRemove,
  useIsFocused,
} from "@react-navigation/native";
import CryptoJS from "crypto-js";

const SignPasscode = () => {
  const { completeSignup, signupData } = useUser();
  const [isMatched, setIsMatched] = useState(false);
  const [finalPin, setFinalPin] = useState("");
  const [loading, setLoading] = useState(false);
  const passRef = useRef(null);
  const keypadRef = useRef();
  const [showModal, setShowModal] = useState(false);
  const [mainLoading, setMainLoading] = useState(false);
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const didNavigateRef = useRef(false);
  const [shouldShowExitPrompt, setShouldShowExitPrompt] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (shouldShowExitPrompt || showModal) {
          return true;
        }

        setShouldShowExitPrompt(true);
        setShowModal(true);
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => backHandler.remove();
    }, [shouldShowExitPrompt, showModal])
  );

  usePreventRemove(isFocused && !shouldShowExitPrompt, ({ data }) => {
    setPendingAction(data.action);
    setShouldShowExitPrompt(true);
    setShowModal(true);
  });

  const handleExitCancel = () => {
    setShowModal(false);
    setShouldShowExitPrompt(false);
  };

  const handleExitConfirm = () => {
    setShowModal(false);
    setMainLoading(true);

    setTimeout(() => {
      if (!didNavigateRef.current) {
        didNavigateRef.current = true;
        navigation.reset({
          index: 0,
          routes: [{ name: "Onboarding" }],
        });
      }
    }, 2000);
  };

  const handleProceed = async () => {
    console.log("Raw finalPin before signup:", JSON.stringify(finalPin));

    if (!isMatched) return;
    if (!finalPin || finalPin.length !== 6) {
      return;
    }

    const hashedPasscode = CryptoJS.SHA256(finalPin).toString();
    console.log(
      "Signing up with:",
      signupData.email || signupData.phone,
      hashedPasscode
    );

    try {
      setMainLoading(true);
      await completeSignup(finalPin, false);

      navigation.navigate("SignComplete");
    } catch (err) {
      console.error("Signup failed:", err.message);
    } finally {
      setMainLoading(false);
    }
  };

 

  return (
    <>
      <Spacer height={20} />
      <StepProgress currentStep={8} totalSteps={8} size={35} strokeWidth={3} />
      <ThemedView style={GlobalStyles.allContainer}>
        <HeaderlogoTitle
          title="Set up your passcode"
          contentPrefix="Enter a 6 digit passcode"
        />
        <Spacer height={25} />

        <PasscodeInput
          ref={passRef}
          keypadRef={keypadRef}
          groupMode="AB"
          pinLength={6}
          onSingleComplete={setFinalPin}
          onMatchChange={setIsMatched}
        />

        <Spacer height={35} />
        <ThemedBtn
          title={loading ? "Setting up..." : "Proceed"}
          onPress={handleProceed}
          disabled={!isMatched || loading}
        />
      </ThemedView>
      <CustomKeypad
        initialVisible={true}
        ref={keypadRef}
        onKeyPress={(val) => {
          passRef.current?.handleKeyPress?.(val);
        }}
        onDelete={() => {
          passRef.current?.handleDelete?.();
        }}
      />
      <ErrCardModal
        visible={showModal}
        title="Exit now?"
        description="You need to set a passcode to continue using your account."
        allowBackdropDismiss={false}
        allowBackGestureDismiss={false}
        onCancel={handleExitCancel}
        onConfirm={handleExitConfirm}
        cancelText="Continue"
        confirmText="Quit"
        isExitPrompt={true}
        hideButtons={false}
        showImage={false}
      />

      <MainLoader visible={mainLoading} preventBackGesture />
    </>
  );
};

export default SignPasscode;

{
  /*     <PasscodeInput
          groupMode="AB"
          pinLength={6}
          passLabel="Enter Your PIN"
          confirmPassLabel="Confirm Your PIN"
          onSingleComplete={(pin) => console.log("User entered PIN:", pin)}
          showForgotLink={true}
          onForgotPress={() => console.log("Forgot PIN pressed")}
        />
 */
}
