import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Colors, GlobalStyles } from "../../constants/Colors";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import GlobalInputBx from "../../components/input/GlobalInputBx";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import MainLoader from "../../components/loaders/MainLoader";
import FontSizes from "../../constants/FontSize";
import ToastMessage from "../../components/otp/ToastMessage";
import { useIsFocused } from "@react-navigation/native";
import { useUser } from "../../context/UserContext";
import { useOtpVerificationHandler } from "../../hooks/signup/otpverify/useOtpVerificationHandler";
import { useNavigation } from "@react-navigation/native";
import StepProgress from "../../components/steps/StepProgress";
import ErrCardModal from "../../components/modal/ErrCardModal";
const otpTimer = require("../../../assets/images/iconlist/time.png");

const SignEmVerify = () => {
  const [otp, setOtp] = useState("");
  const { signupData } = useUser();
  const userEmail = signupData?.email || "";
  const isFocused = useIsFocused();
  const navigation = useNavigation();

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
    toastMessage: `A verification code has been sent to your email ${userEmail}`,
  });

  const handleNext = () => {
    setShowModal(false);
    if (modalData.isSuccess) {
      navigation.navigate("SignAddress");
    } else {
      setOtp("");
    }
  };

  return (
    <>
      <StepProgress
                currentStep={5}
                totalSteps={8}
                size={35}
                strokeWidth={3}
              />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ThemedView style={styles.container}>
            <ThemedView style={{ flex: 1 }}>
            
              <ThemedView style={GlobalStyles.allContainer}>
                <HeaderlogoTitle
                  title="Verify Email"
                  contentPrefix="Enter the OTP sent to your email "
                  extraContentPrefixes={[
                    {
                      strong: userEmail,
                      prefix: "Enter it below to continue.",
                    },
                  ]}
                />
                <Spacer height={25} />
                <GlobalInputBx
                  placeholder="OTP"
                  keyboardType={
                    Platform.OS === "ios" ? "number-pad" : "numeric"
                  }
                  value={otp}
                  onChangeText={setOtp}
                  autoFocus={false}
                  showFlag={false}
                  showDivider={false}
                  maxLength={6}
                  showOtp={true}
                  onResend={handleResend}
                  shouldStart={shouldStartCounter}
                />

                <Spacer height={35} />

                <ThemedBtn
                  title="Verify"
                  onPress={() => {
                    Keyboard.dismiss();
                    setLoading(true);

                    setTimeout(() => {
                      setLoading(false);

                      setShouldGoBack(false);

                      if (otp === "222222") {
                        setModalData({
                          title: "Success!",
                          description:
                            "Your email has been verified successfully.",
                          isSuccess: true,
                          isExitPrompt: false,
                          image: require("../../../assets/images/iconlist/success.png"),
                        });
                        setShowModal(true);

                        setTimeout(() => {
                          setShowModal(false);
                          setLoading(true);

                          setTimeout(() => {
                            setLoading(false);
                            navigation.navigate("SignAddress");
                          }, 2000);
                        }, 1000);
                      } else {
                        setModalData({
                          title: "Failed!",
                          description: "OTP verification code error",
                          isSuccess: false,
                          isExitPrompt: false,
                          image: require("../../../assets/images/iconlist/failed.png"),
                        });
                        setShowModal(true);
                      }
                    }, 2000);
                  }}
                  disabled={otp.length !== 6}
                  visible={true}
                  width="90%"
                />

                <MainLoader visible={loading} preventBackGesture />
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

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

      <ToastMessage
        visible={showToast}
        onHide={() => setShowToast(false)}
        message={`A verification code has been sent to your email ${userEmail}`}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 5,
    marginTop: 20,
  },
  donthaveCnt: {
    flexDirection: "row",
    alignItems: "center",
  },
  donthaveTxt: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  link: {
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginLeft: 5,
  },
});

export default SignEmVerify;
