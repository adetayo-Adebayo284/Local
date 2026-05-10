import React, { useRef } from "react";
import {
  useNavigation,
  useIsFocused,
  useRoute,
} from "@react-navigation/native";
import { GlobalStyles } from "../../constants/Colors";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import PasscodeInput from "../../components/passwordsInput/PasscodeInput";
import CustomKeypad from "../../components/custompad/CustomKeypad";
import MainLoader from "../../components/loaders/MainLoader";
import ErrCardModal from "../../components/modal/ErrCardModal";
import ToastMessage from "../../components/otp/ToastMessage";
import { useOtpVerificationHandler } from "../../hooks/signup/otpverify/useOtpVerificationHandler";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import AnimatedEntryView from "../../components/animations/AnimatedEntryView";
const otpSuccessImage = require("../../../assets/animations/Successex.json");
const otpFailedImage = require("../../../assets/animations/failed.json");
const otpTimer = require("../../../assets/images/iconlist/time.png");

const SignNumOtp = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const passRef = useRef(null);
  const keypadRef = useRef();
  const route = useRoute();
  const phoneParam = route?.params?.phone || "";

  // Normalize phone number display
  const normalizeTo234 = (phone) => {
    if (!phone) return "";
    let clean = phone.replace(/\D/g, "");
    if (clean.startsWith("234")) return clean.slice(3);
    if (clean.startsWith("0")) return clean.slice(1);
    return clean;
  };
  const formattedPhone = normalizeTo234(phoneParam);

  // Use shared OTP handler
  const {
    showToast,
    setShowToast,
    loading,
    setLoading,
    shouldStartCounter,
    showModal,
    setShowModal,
    modalData,
    setModalData,
    handleResend,
    handleModalConfirm,
    handleModalCancel,
    shouldGoBack,
    setShouldGoBack,
  } = useOtpVerificationHandler({
    startCountdown: true,
    exitImage: otpTimer,
    toastMessage: "A verification code has been sent to your mobile number",
    navigation,
    isFocused,
  });

  const handleOtpComplete = (enteredOtp) => {
    keypadRef.current?.hide?.();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const success = enteredOtp === "222222";

      setShouldGoBack(false);

      if (success) {
        setModalData({
          title: "Success!",
          description: "Your phone number has been verified successfully",
          isSuccess: true,
          isExitPrompt: false,
          image: otpSuccessImage,
        });
      } else {
        setModalData({
          title: "Failed!",
          description: "OTP verification code error",
          isSuccess: false,
          isExitPrompt: false,
          image: otpFailedImage,
        });
      }

      setShowModal(true);

      if (success) {
        setTimeout(() => {
          setShowModal(false);
          navigation.navigate("SignIDveri");
          /* navigation.navigate("SignAddress"); */
        }, 1500);
      }
    }, 2000);
  };

  return (
    <>
      <Spacer height={15} />
      <ThemedScrolled style={{ flex: 1 }}>
       

        <ThemedView style={GlobalStyles.allContainer}>
          <HeaderlogoTitle
            title="Enter OTP"
            contentPrefix="We have sent a 6 digit code to your phone number "
            extraContentPrefixes={[
              {
                strong: `+234 ${formattedPhone}`,
                prefix: "Enter it below to continue.",
              },
            ]}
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
              onResendPress={handleResend}
              showResend={!shouldStartCounter}
            />
          </AnimatedEntryView>
        </ThemedView>
      </ThemedScrolled>
      {isFocused && (
        <ErrCardModal
          visible={showModal}
          title={modalData.title}
          description={modalData.description}
          isSuccess={modalData.isSuccess}
          isExitPrompt={modalData.isExitPrompt}
          image={modalData.image}
          showImage={!!modalData.image}
          singleBtn={!shouldGoBack}
          singleBtnType="filled"
          confirmText={shouldGoBack ? "Stay" : "Retry"}
          cancelText={shouldGoBack ? "Leave" : ""}
          hideButtons={modalData.isSuccess}
          allowBackdropDismiss={!modalData.isExitPrompt}
          allowBackGestureDismiss={!modalData.isExitPrompt}
          onConfirm={handleModalConfirm}
          onCancel={handleModalCancel}
        />
      )}

      <CustomKeypad
        initialVisible
        ref={keypadRef}
        onKeyPress={(val) => passRef.current?.handleKeyPress(val)}
        onDelete={() => passRef.current?.handleDelete()}
      />
      <ToastMessage
        visible={showToast}
        message="A verification code has been sent to your mobile number"
        onHide={() => setShowToast(false)}
      />
      {loading && <MainLoader visible preventBackGesture />}
    </>
  );
};

export default SignNumOtp;
