import React, { useRef, useState, useEffect } from "react";
import {
  useNavigation,
  useIsFocused,
  useRoute,
} from "@react-navigation/native";
import { GlobalStyles } from "../../constants/Colors";
import { normalizeTo234 } from "../utils/authUtil";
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
const SignNumOtp = ({ onVerified = undefined }) => {
 
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const route = useRoute();
  const passRef = useRef();
  const keypadRef = useRef();
  const devOtp = route?.params?.devOtp || "";
  const phoneParam = route?.params?.phone || "";
  const formattedPhone = normalizeTo234(phoneParam);
  const initialOtpSent = !!route?.params?.otpSent;
  const initialOtpExpires = route?.params?.otpExpires || undefined;
  const [devCardKey, setDevCardKey] = useState(0);
  const modeFromRoute = route?.params?.mode || "register";
  const {
    shouldStartCounter,
    showModal, // from hook
    modalData, // { title, description, isSuccess, isExitPrompt, image }
    handleResend,
    handleModalConfirm,
    handleModalCancel,
    handleOtpComplete,
    otpSeconds,
    lastDevOtp,
    shouldGoBack,
  } = useUnifiedOtpHandler({
    passRef,
    keypadRef,
    startCountdown: true,
    exitImage: otpTimer,
    toastMessage: "A verification code has been sent to your mobile number",
    phoneParam,
    onSuccessNavigateTo: "SignIDveri",
    initialOtpSent,
    initialDevOtp: devOtp,
    initialOtpExpires,
    contactType: "phone",
    mode: modeFromRoute,
    onVerified,
  });
  const [otpToShow, setOtpToShow] = useState(devOtp ?? null);
  const [showDevCard, setShowDevCard] = useState(Boolean(devOtp));
  useEffect(() => {
    if (lastDevOtp) {
      setOtpToShow(lastDevOtp);
      setShowDevCard(true);
    } else if (devOtp) {
      setOtpToShow(devOtp);
      setShowDevCard(true);
    }
  }, [lastDevOtp, devOtp]);
  useEffect(() => {
    if (otpSeconds <= 0) setShowDevCard(false);
  }, [otpSeconds]);
  const handleResendWrapped = async () => {
    const res = await handleResend();
    const newOtp =
      res?.serverOtp ?? res?.devOtp ?? res?.otp ?? res?.code ?? null;
    if (res?.success && newOtp) {
      setOtpToShow(String(newOtp));
      setShowDevCard(true);
      setDevCardKey((k) => k + 1);
    }
    return res;
  };
 
  const activeActionIdRef = useRef(null);

  useEffect(() => {
    // OPEN SHEET WHEN showModal = true (only when this screen is focused)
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
          try {
            await ModalActions[actionId]?.closeSheet?.();
          } catch (e) {
            console.warn("closeSheet failed in onConfirm", e);
          }

          try {
            await handleModalConfirm();
          } catch (e) {
            console.warn("handleModalConfirm failed in onConfirm", e);
          }

          return false;
        },

        onCancel: async () => {
          try {
            await ModalActions[actionId]?.closeSheet?.();
          } catch (e) {
            console.warn("closeSheet failed in onCancel", e);
          }
          await new Promise((r) => setTimeout(r, 300));

          try {
            await handleModalCancel();
          } catch (e) {
            console.warn("handleModalCancel failed in onCancel", e);
          }

          return false;
        },
      };

      // Open the sheet
      navigation.navigate("BottomSheetModalScreen", {
        actionId,
        contentProps,
        isExitPrompt: isExit,
        dbg: true,
        dbgPan: true,
        dbgOut: true,
        sheetHeight: 300,
      });
    }

    // CLOSE SHEET WHEN showModal = false (hook says "hide modal")
    // Run this regardless of focus so auto-close works even if the bottom sheet
    // steals focus when it was opened.
    if (!showModal && activeActionIdRef.current) {
      const aid = activeActionIdRef.current;
      activeActionIdRef.current = null;

      // Prefer to fully pop the BottomSheet screen so its backdrop is removed
      // from the navigation stack. Fall back to closeSheet if not available.
      const closer =
        ModalActions[aid]?.closeAndGoBack || ModalActions[aid]?.closeSheet;

      // run closer in a detached async IIFE so we don't make the effect async
      if (typeof closer === "function") {
        (async () => {
          try {
            await closer();
          } catch (e) {
            console.warn("Modal closer failed:", e);
            try {
              ModalActions[aid]?.closeSheet?.();
            } catch (ee) {}
          }

          // Cleanup
          setTimeout(() => {
            delete ModalActions[aid];
          }, 1000);
        })();
      } else {
        // If no closer, just cleanup
        setTimeout(() => {
          delete ModalActions[aid];
        }, 1000);
      }
    }
  }, [
    showModal,
    isFocused,
    modalData,
    shouldGoBack,
    handleModalConfirm,
    handleModalCancel,
    navigation,
  ]);

  return (
    <>
      <ThemedScrolled style={{ flex: 1 }}>
        <ThemedView style={GlobalStyles.allContainer}>
          <HeaderlogoTitle
            title="Verify phone number"
            contentPrefix="Please enter the OTP sent to "
            contentMidText={`+234 ${formattedPhone}`}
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
          {showDevCard && otpToShow && (
            <ThemedCard key={`dev-card-${devCardKey}-${otpToShow}`}>
              <AmountHeader title="This is just for testing" otp={otpToShow} />
              <ThemedText>
                Your OTP code is{" "}
                <ThemedText style={{ fontWeight: "700" }}>
                  {otpToShow}
                </ThemedText>
              </ThemedText>
            </ThemedCard>
          )}
        </ThemedView>
      </ThemedScrolled>
      <CustomKeypad
        initialVisible
        ref={keypadRef}
        onKeyPress={(val) => passRef.current?.handleKeyPress(val)}
        onDelete={() => passRef.current?.handleDelete()}
      />
    </>
  );
};
export default SignNumOtp;
