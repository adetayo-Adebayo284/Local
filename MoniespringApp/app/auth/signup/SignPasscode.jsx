import React, { useState, useRef, useCallback } from "react";
import { BackHandler } from "react-native";
import {
  useFocusEffect,
  useNavigation,
  usePreventRemove,
  useIsFocused,
  useRoute,
} from "@react-navigation/native";
import { resetRoot } from "../../navigation/NavigationService";

import { GlobalStyles } from "../../constants/Colors";
import { markSessionInactive as serverMarkSessionInactive } from "../sessions/lib/sessionFunction";
import { databases } from "../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import { useUser } from "../../context/user/usercontext/UserContext";
import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";
import AnimatedEntryView from "../../components/animations/AnimatedEntryView";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import PasscodeInput from "../../components/passwordsInput/PasscodeInput";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import CustomKeypad from "../../components/custompad/CustomKeypad";
import StepProgress from "../../components/steps/StepProgress";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const SignPasscode = ({
  mode = "signup",
  userId = null,
  onSuccess = null,
  setUserPin: setUserPinProp = null,
}) => {
  const {
    completeSignup,
    signupData,
    setUserPin: contextSetUserPin,
    loading: globalLoading,
    setLoading: setGlobalLoading,
    refreshUser,
  } = useUser();

  const setUserPin = setUserPinProp || contextSetUserPin;
  const [isMatched, setIsMatched] = useState(false);
  const [finalPin, setFinalPin] = useState("");
  const [loading, setLoading] = useState(false);
  const passRef = useRef(null);
  const keypadRef = useRef();
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const route = useRoute();
  const didNavigateRef = useRef(false);
  const activeActionIdRef = useRef(null);
  const suppressOpenRef = useRef(false);

  const referredBy =
    signupData?.referredBy || route?.params?.referredBy || null;

  const showLoader = (dbg = true) => navigation.navigate("LoaderScrn", { dbg });
  const hideLoader = () => navigation.canGoBack() && navigation.goBack();

  const LAST_LOGIN_INPUT_KEY = "lastLoginInput";
  const EXIT_PROMPT_DESC = "You need to set up a passcode for your account";

  const openExitPrompt = () => {
    if (suppressOpenRef.current || activeActionIdRef.current) return;

    const actionId = `exit_${Date.now()}`;
    activeActionIdRef.current = actionId;

    ModalActions[actionId] = {
      onConfirm: async () => {
        suppressOpenRef.current = true;
        setTimeout(() => (suppressOpenRef.current = false), 800);
        await ModalActions[actionId]?.closeSheet?.();
        delete ModalActions[actionId];
        activeActionIdRef.current = null;
      },

      onCancel: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        await new Promise((r) => setTimeout(r, 150));

        resetRoot([{ name: "SplashScreen", params: { nextRoute: "Tabs" } }]);

        delete ModalActions[actionId];
        activeActionIdRef.current = null;
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbg: true,
      dbgOut: true,
      dbgPan: true,
      isExitPrompt: true,
      sheetHeight: 250,
      contentProps: {
        sheetTitle: "Exit now?",
        sheetDescription: EXIT_PROMPT_DESC,
        confirmText: "Stay",
        cancelText: "Leave",
        primaryIsConfirm: true,
        primaryFillsRest: true,
        textAlign: "center",
        showLottie: false,
      },
    });
  };

  // Regular error sheet (unchanged)
  const openErrorSheet = ({ title, description, onConfirm = () => {} }) => {
    if (suppressOpenRef.current || activeActionIdRef.current) return;

    const actionId = `error_${Date.now()}`;
    activeActionIdRef.current = actionId;

    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        onConfirm();
        delete ModalActions[actionId];
        activeActionIdRef.current = null;
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbg: true,
      dbgOut: true,
      dbgPan: true,
      sheetHeight: 250,
      contentProps: {
        sheetTitle: title,
        sheetDescription: description,
        singleBtn: true,
        confirmText: "Okay",
        primaryIsConfirm: true,
        textAlign: "center",
      },
    });
  };

  if (mode !== "forgotPasscode") {
    useFocusEffect(
      useCallback(() => {
        const onBackPress = () => {
          if (suppressOpenRef.current || activeActionIdRef.current) return true;
          openExitPrompt();
          return true;
        };

        const sub = BackHandler.addEventListener(
          "hardwareBackPress",
          onBackPress
        );
        return () => sub.remove();
      }, [])
    );

    usePreventRemove(isFocused, () => {
      if (suppressOpenRef.current || activeActionIdRef.current) return;
      openExitPrompt();
    });
  }

  const handleProceed = async () => {
    if (!isMatched || !finalPin || finalPin.length !== 6) return;

    try {
      if (mode === "signup" && typeof setGlobalLoading === "function") {
        setGlobalLoading(true);
      }
      setLoading(true);
      showLoader();

      if (mode === "forgotPasscode") {
        if (!userId || !setUserPin) {
          throw new Error("Missing required data for passcode recovery.");
        }

        const ok = await setUserPin(finalPin, "passcode", userId);
        if (!ok) throw new Error("Failed to update passcode.");

        await SecureStore.deleteItemAsync(`user_pin_${userId}`);
        await SecureStore.deleteItemAsync(`biometric_enabled_${userId}`);
        await AsyncStorage.removeItem(LAST_LOGIN_INPUT_KEY);

        try {
          const userDoc = await databases.getDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            userId
          );
          if (userDoc.$id) {
            await serverMarkSessionInactive({ userDocId: userDoc.$id });
          }
        } catch (err) {
          console.warn("Session cleanup failed:", err);
        }

        hideLoader();
        navigation.replace("PassRecSuccess", { userId });
        return;
      }

      await completeSignup(finalPin, { deferRefresh: true });
      if (mode === "signup") await refreshUser(false);

      hideLoader();
      setTimeout(() => {
        if (!didNavigateRef.current) {
          didNavigateRef.current = true;
          navigation.replace("SignComplete");
        }
      }, 300);
    } catch (err) {
      hideLoader();
      openErrorSheet({
        title: "Error",
        description: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
      if (mode === "signup" && typeof setGlobalLoading === "function") {
        setGlobalLoading(false);
      }
    }
  };

  return (
    <>
      <StepProgress
        currentStep={mode === "forgotPasscode" ? 1 : 8}
        totalSteps={mode === "forgotPasscode" ? 1 : 9}
        size={35}
        strokeWidth={3}
      />

      <ThemedView style={GlobalStyles.allContainer}>
        <HeaderlogoTitle
          title={
            mode === "forgotPasscode"
              ? "Reset your passcode"
              : "Set up your passcode"
          }
          contentPrefix="Enter a 6 digit passcode"
        />
        <Spacer height={25} />

        <AnimatedEntryView from="top" delay={30}>
          <PasscodeInput
            ref={passRef}
            keypadRef={keypadRef}
            groupMode="AB"
            pinLength={6}
            onSingleComplete={setFinalPin}
            onMatchChange={setIsMatched}
            eyeToggleGroup="A"
          />

          <Spacer height={35} />
          <ThemedBtn
            width="90%"
            title={
              loading || (mode === "signup" && globalLoading)
                ? mode === "forgotPasscode"
                  ? "Updating..."
                  : "Setting up..."
                : mode === "forgotPasscode"
                ? "Update Passcode"
                : "Proceed"
            }
            onPress={handleProceed}
            disabled={
              !isMatched || loading || (mode === "signup" && globalLoading)
            }
          />
        </AnimatedEntryView>
      </ThemedView>

      <CustomKeypad
        initialVisible={true}
        ref={keypadRef}
        onKeyPress={(val) => passRef.current?.handleKeyPress?.(val)}
        onDelete={() => passRef.current?.handleDelete?.()}
      />
    </>
  );
};

export default SignPasscode;
