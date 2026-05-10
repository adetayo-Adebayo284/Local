// SignEmVerify.jsx
import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  useNavigation,
  useIsFocused,
  useRoute,
} from "@react-navigation/native";
import { GlobalStyles } from "../../constants/Colors";
import useUnifiedOtpHandler from "../hooks/useUnifyOtpHandler";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import PasscodeInput from "../../components/passwordsInput/PasscodeInput";
import CustomKeypad from "../../components/custompad/CustomKeypad";
import AmountHeader from "../../components/amountbox/AmountHeader";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import AnimatedEntryView from "../../components/animations/AnimatedEntryView";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";

const otpTimer = require("../../../assets/images/iconlist/time.png");

const SignEmVerify = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();
  const params = route?.params ?? {};
  const userId = params.userId ?? null;
  // accept multiple param names and normalise
  const devOtp = params.devOtp ?? params.initialDevOtp ?? null;
  const emailParam = params.emailParam ?? params.email ?? "";
  const initialOtpSent = !!(params.otpSent ?? params.initialOtpSent);
  const initialOtpExpires =
    params.initialOtpExpires ?? params.otpExpires ?? undefined;

  // IMPORTANT: determine the current mode (register / changeEmail / etc.)
  const currentMode = params.mode ?? "register";

  const passRef = useRef();
  const keypadRef = useRef();
  const activeActionIdRef = useRef(null);

  // only provide onVerified -> Ref when doing changeEmail
  const onVerifiedHandler =
    currentMode === "changeEmail"
      ? ({ identifier /* email */, identifierType, result }) => {
          navigation.navigate("Ref", {
            email: identifier,
            userId,
          });
        }
      : undefined;

  const {
    loading,
    shouldStartCounter,
    showModal,
    modalData,
    handleResend,
    lastDevOtp,
    handleModalConfirm,
    handleModalCancel,
    handleOtpComplete,
    otpSeconds,
    shouldGoBack,
  } = useUnifiedOtpHandler({
    passRef,
    keypadRef,
    startCountdown: true,
    exitImage: otpTimer,
    toastMessage: `A verification code has been sent to your email ${emailParam}`,
    emailParam,
    mode: currentMode, // <<< make sure hook uses correct mode
    initialOtpSent,
    initialDevOtp: devOtp,
    initialOtpExpires,
    contactType: "email",
    // Only attach onVerified when changeEmail — otherwise leave undefined
    onVerified: onVerifiedHandler,
    // keep disableFocusEffect param in case caller wants to prevent focus-sends
    disableFocusEffect: params.disableFocusEffect ?? false,
  });

  const [otpToShow, setOtpToShow] = useState(devOtp ?? null);
  const [showDevCard, setShowDevCard] = useState(Boolean(devOtp));

  // Sync dev OTP from hook
  useEffect(() => {
    if (lastDevOtp) {
      setOtpToShow(lastDevOtp);
      setShowDevCard(true);
    } else {
      setOtpToShow(devOtp ?? null);
      if (devOtp) setShowDevCard(true);
    }
  }, [lastDevOtp, devOtp]);

  useEffect(() => {
    if (typeof otpSeconds === "number" && otpSeconds <= 0) {
      setShowDevCard(false);
    }
  }, [otpSeconds]);

  const handleResendWrapped = useCallback(async () => {
    try {
      const res = await handleResend();
      if (res?.success) {
        setShowDevCard(true);
      }
      return res;
    } catch (e) {
      console.warn("handleResendWrapped error:", e);
      return { success: false, message: e?.message || "Resend failed" };
    }
  }, [handleResend]);

  // OPEN / CLOSE BottomSheet (use the hook's showModal/modalData)
  // Note: do NOT bail-out here when disableFocusEffect is true — UI should still show modal.
  useEffect(() => {
    // OPEN SHEET when this screen is focused and hook wants modal open
    if (isFocused && showModal) {
      const actionId = `otp_modal_${Date.now()}`;
      activeActionIdRef.current = actionId;

      const isExit = !!modalData?.isExitPrompt;
      const isSuccess = !!modalData?.isSuccess;

      const contentProps = {
        sheetTitle: modalData?.title ?? "",
        sheetDescription: modalData?.description ?? "",
        showButtons: !isSuccess,
        singleBtn: isSuccess || !shouldGoBack,
        confirmText: shouldGoBack ? "Stay" : "Retry",
        cancelText: shouldGoBack ? "Leave" : "",
        primaryFillsRest: true,
        primaryIsConfirm: true,
        showLottie: !!modalData?.image && !isExit,
        lottieSource: !isExit ? modalData?.image : null,
        showHeaderImage: isExit && !!modalData?.image,
        headerImage: isExit ? modalData?.image : null,
      };

      ModalActions[actionId] = {
        onConfirm: async () => {
          await ModalActions[actionId]?.closeSheet?.();
          handleModalConfirm();
          return false;
        },
        onCancel: async () => {
          await ModalActions[actionId]?.closeSheet?.();
          await new Promise((r) => setTimeout(r, 300));
          handleModalCancel();
          return false;
        },
      };

      navigation.navigate("BottomSheetModalScreen", {
        actionId,
        contentProps,
        isExitPrompt: isExit,
        sheetHeight: 300,
        dbg: true,
        dbgPan: true,
        dbgOut: true,
      });
    }

    // CLOSE sheet when hook hides it
    if (!showModal && activeActionIdRef.current) {
      const aid = activeActionIdRef.current;
      activeActionIdRef.current = null;

      const closer =
        ModalActions[aid]?.closeAndGoBack || ModalActions[aid]?.closeSheet;
      if (typeof closer === "function") {
        (async () => {
          try {
            await closer();
          } catch (e) {
            console.warn("BottomSheet closer failed:", e);
          }
          setTimeout(() => delete ModalActions[aid], 1000);
        })();
      } else {
        setTimeout(() => delete ModalActions[aid], 1000);
      }
    }
  }, [
    isFocused,
    showModal,
    modalData,
    shouldGoBack,
    navigation,
    handleModalConfirm,
    handleModalCancel,
  ]);

  useEffect(() => {
    console.log("SignEmVerify params:", params);
  }, [params]);

  return (
    <>
      <ThemedScrolled style={{ flex: 1 }}>
        <ThemedView style={GlobalStyles.allContainer}>
          <HeaderlogoTitle
            title="Verify Email"
            contentPrefix="Please enter the OTP sent to "
            contentMidText={emailParam}
          />

          <Spacer height={25} />
          <AnimatedEntryView from="top" delay={30}>
            <PasscodeInput
              ref={passRef}
              keypadRef={keypadRef}
              passLabel="Fill in the box below with the code"
              groupMode="A"
              pinLength={6}
              showToggleEye={false}
              showDigit={true}
              onSingleComplete={handleOtpComplete}
              showOtpCounter={true}
              shouldStartCounter={shouldStartCounter}
              onResendPress={handleResendWrapped}
              showResend={!shouldStartCounter}
              otpSeconds={otpSeconds}
            />
          </AnimatedEntryView>

          <Spacer />

          {showDevCard && otpToShow ? (
            <ThemedCard>
              <AmountHeader title="This is just for testing" />
              <ThemedText>
                Your OTP code is{" "}
                <ThemedText style={{ fontWeight: "700" }}>
                  {otpToShow || "—"}
                </ThemedText>
              </ThemedText>
            </ThemedCard>
          ) : null}
        </ThemedView>
      </ThemedScrolled>

      {/* Keypad */}
      <CustomKeypad
        initialVisible
        ref={keypadRef}
        onKeyPress={(val) => passRef.current?.handleKeyPress(val)}
        onDelete={() => passRef.current?.handleDelete?.()}
      />
    </>
  );
};

export default SignEmVerify;
