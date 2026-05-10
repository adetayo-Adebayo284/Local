import React, { useEffect } from "react";
import {
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import {  GlobalStyles } from "../../../constants/Colors";
import ThemedView from "../../../components/themedui/ThemedView";
import GlobalInputBx from "../../../components/input/GlobalInputBx";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import HeaderlogoTitle from "../../../components/header/HeaderlogoTitle";
import Spacer from "../../../components/themedui/Spacer";
import StepProgress from "../../../components/steps/StepProgress";

import FontSizes from "../../../constants/FontSize";
import useVerifyId from "../../hooks/useverifyId";
import AlreRef from "../../../components/signupLs/AlreRef";
import { ModalActions } from "../../../components/customBottmSheet/utils/ModalActions";

const NinScrn = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const isUpgradeFlow = route?.params?.upgradeFlow === true;

  const {
    conf,
    value,
    onChangeText,
    isBtnDisabled,
    handleNext,
    btnLoading,
    showModal,
    isSuccess,
    errorMsg,
    onModalHide,
    setShowModal,
    confirmHelpAction,
    currentActionId,
  } = useVerifyId({ initialIdType: "nin" });

  // Open centralized bottom sheet instead of BottomListModal
  const openResultSheet = () => {
    if (!showModal || !currentActionId) return;

    const actionId = currentActionId;

    const contentProps = {
      sheetTitle: isSuccess ? "Success" : "Verification Failed",
      sheetDescription:
        errorMsg ||
        (isSuccess
          ? "Your NIN has been verified successfully."
          : "We couldn't verify your NIN. Please try again."),
      showLottie: true,
      lottieSource: isSuccess ? conf.successAnim : conf.failedAnim,
      singleBtn: true,
      confirmText: "Okay",
      primaryFillsRest: true,
      primaryIsConfirm: true,
    };

    // Store actions so BottomSheetModalScreen can call them
    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        setShowModal(false);
        onModalHide?.();
      },
      onCancel: async () => {
        setShowModal(false);
        onModalHide?.();
        await ModalActions[actionId]?.closeSheet?.();
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps,
      dbgOut: true,
      dbg: true,
      dbgPan: true,

      sheetHeight: 300,
    });
  };

  // Trigger sheet whenever showModal becomes true
  useEffect(() => {
    if (showModal) {
      openResultSheet();
    }
  }, [showModal]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ThemedView style={{ flex: 1 }}>
          {!isUpgradeFlow && (
            <StepProgress
              currentStep={3}
              totalSteps={9}
              size={35}
              strokeWidth={3}
            />
          )}

          <ThemedView style={{ flex: 1 }}>
            <ThemedView style={[GlobalStyles.allContainer]}>
              <HeaderlogoTitle
                title={conf.title}
                contentPrefix="Confirming your NIN helps us verify your identity and keep your account from fraud "
              />
              <Spacer height={15} />
              <GlobalInputBx
                placeholder={conf.placeholder}
                showFlag={false}
                value={value}
                autoFocus={false}
                showDivider={false}
                onChangeText={onChangeText}
                editable={!btnLoading}
                maxLength={11}
                showCountryCode={false}
                keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
              />

              <Spacer height={20} />

              <AlreRef
                promptText={conf.footerTitle}
                actionText={conf.actionTitle}
                onPress={confirmHelpAction}
              />
              <Spacer height={20} />
              <ThemedBtn
                title="Next"
                onPress={handleNext}
                disabled={isBtnDisabled}
                loading={btnLoading}
                paddingVertical={14}
                width={"90%"}
              />
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = {
  titles: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Medium",
    textAlign: "center",
  },
};

export default NinScrn;
