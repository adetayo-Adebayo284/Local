import React, { useRef, useEffect, useState } from "react";
import {
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Colors, GlobalStyles } from "../../constants/Colors";
import { referandearnValidateCde } from "../../screens/home/homeservice/referEarn/services/referandearnValidateCde";
import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";
import { cleanAndFormatPhone } from "../utils/authUtil";
import { CountryList } from "../../script/countryList/countryList";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import useUnifiedHandler from "../hooks/useUnifiedHandler";
import GlobalInputBx from "../../components/input/GlobalInputBx";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import FontSizes from "../../constants/FontSize";
import AlreRef from "../../components/signupLs/AlreRef";
import TermsAgreement from "../../components/terms/TermsAgreement";
import StepProgress from "../../components/steps/StepProgress";
import noteErr from "../../../assets/animations/noteErr.json";

const SignNum = () => {
  const navigation = useNavigation();
  const haveReferModalRef = useRef();
  const [referralInput, setReferralInput] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(null);

  // referral states
  const [refLoading, setRefLoading] = useState(false);
  const [refError, setRefError] = useState("");
  const [refApplied, setRefApplied] = useState(false);
  const [referrerId, setReferrerId] = useState(null);
  const [appliedCode, setAppliedCode] = useState("");

  const {
    phone,
    setPhone,
    error,
    agree,
    showModal,
    modalDescription,
    modalType,
    handleAgreeToggle,
    handleNext,
    handleCloseModal,
    navigateLogin,
    setError,
    referralCode,
    setReferralCode,
    referredBy,
    setReferredBy,
    signupData,
    setSignupData,
  } = useUnifiedHandler({ mode: "phone" });

  useEffect(() => {
    if (showModal) openInfoModal();
  }, [showModal]);

  /* ======================
     COUNTRY PICKER
  ====================== */
  const openCountryPicker = () => {
    const actionId = `pick_country_${Date.now()}`;

    ModalActions[actionId] = {
      onSelect: async (item) => {
        setSelectedCountry(item);
        await ModalActions[actionId]?.closeAndGoBack?.();
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps: {
        sheetTitle: "Pick a country",
        sheetDescription: "Select your country of residence",
        sheetBtn: false,
        listProps: {
          data: CountryList,
          showImage: true,
          imageKey: "flag",
          showRadio: true,
          keyExtractor: (item) => item.id,
          itemTitleKey: "name",
          selectedId: selectedCountry?.id,
          closeDelay: 200,
          onSelect: (item) => ModalActions[actionId]?.onSelect?.(item),
        },
      },
      sheetHeight: 400,
    });
  };

  const openCountryPickerSafely = () => {
    Keyboard.dismiss();
    setTimeout(openCountryPicker, 100);
  };

  /* ======================
     INFO MODAL
  ====================== */
  const openInfoModal = () => {
    const actionId = `info_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: () => {
        try {
          ModalActions[actionId]?.closeSheet?.();
        } catch (err) {}

        setTimeout(() => {
          try {
            if (modalType === "registered") navigateLogin();
            else handleCloseModal();
          } catch (e) {}
        }, 230);
      },
      onCancel: () => {
        try {
          handleCloseModal();
          ModalActions[actionId]?.closeSheet?.();
        } catch (err) {}
      },
      onHide: () => {
        try {
          handleCloseModal();
        } catch (e) {}
      },
    };

    const contentProps = {
      sheetTitle:
        modalType === "terms"
          ? "Note"
          : modalType === "error"
          ? "Error"
          : "Note",

      sheetDescription: modalDescription || "",

      singleBtn: modalType !== "registered",
      cancelText: modalType === "registered" ? "Cancel" : "",
      confirmText:
        modalType === "registered"
          ? "Login now"
          : modalType === "terms"
          ? "Confirm"
          : modalType === "error"
          ? "Retry"
          : "Okay",

      showLottie: true,
      lottieSource: noteErr,
      primaryFillsRest: true,
      primaryIsConfirm: true,
      secondaryWidth: 130,
      modalMode: "info",
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps,
      dbg: true,
      dbgOut: true,
      dbgPan: true,
      sheetHeight: 300,
    });
  };

  /* ======================
     APPLY REFERRAL CODE
  ====================== */
  const applyReferralCode = async (actionId, codeParam) => {
    const code = (codeParam ?? referralInput ?? "").trim();
    setRefError("");

    if (!code) {
      setRefError("Please enter a code");
      ModalActions[actionId]?.setError?.("Please enter a code");
      return;
    }

    try {
      setRefLoading(true);
      console.log("[Referral] Validating:", code);

      const { doc } = await referandearnValidateCde(code);

      if (doc) {
        setRefApplied(true);
        setAppliedCode(code);
        setReferrerId(doc.$id);
        setReferredBy(doc.$id);

        setSignupData((prev) => ({
          ...(prev || {}),
          referredBy: doc.$id,
          referralCode: code,
        }));

        await ModalActions[actionId]?.closeAndGoBack?.();
      } else {
        setRefError("Invalid code! Please try again");
        ModalActions[actionId]?.setError?.("Invalid code! Please try again");
      }
    } catch (err) {
      console.error("[Referral] error:", err);
      setRefError("Something went wrong. Try again.");
      ModalActions[actionId]?.setError?.("Something went wrong. Try again.");
    } finally {
      setRefLoading(false);
    }
  };

  const openRefferalSheet = () => {
    const actionId = `ref_${Date.now()}`;
    ModalActions[actionId] = ModalActions[actionId] || {};
    ModalActions[actionId].onApply = async (code) => {
      await applyReferralCode(actionId, code);
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      sheetHeight: 570,
      contentProps: {
        useReferInput: true,
        referInputProps: {
          initialValue: referralInput || "",
          loading: !!refLoading,
          errorMessage: refError || "",
          placeholder: "Enter referral code",
          btnTitle: "Apply",
        },
      },
    });
  };

  return (
    <>
      <StepProgress currentStep={1} totalSteps={8} size={35} strokeWidth={3} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ThemedScrolled style={{ flex: 1 }}>
            <ThemedView style={[GlobalStyles.allContainer]}>
              <HeaderlogoTitle
                title="Enter your phone number"
                contentPrefix="Enter a valid phone number, which will be stored and used to create your "
                strongText="Moniespring"
                contentSuffix="account"
              />

              <Spacer height={25} />

              <GlobalInputBx
                placeholder="Enter Phone Number"
                value={phone}
                onChangeText={(input) => {
                  const formatted = cleanAndFormatPhone(input);
                  setPhone(formatted);
                  if (error) setError("");
                }}
                autoFocus={false}
                showFlag={true}
                countryCode="234"
                errorVisible={!!error}
                errorMessage={error}
                errorBackgroundColor={Colors.backgrwarn}
                errorTextColor={Colors.warning}
                maxLength={13}
                formatAsPhone={true}
                imagePress={true}
                imageOnPress={openCountryPickerSafely}
              />

              <Spacer height={25} />

              <AlreRef
                promptText={
                  refApplied ? "Referral code verified" : "Got an invite code?"
                }
                actionText={refApplied ? appliedCode : "Use here"}
                actionTextStyle={
                  refApplied
                    ? { color: Colors.warning, fontWeight: "700" }
                    : undefined
                }
                onPress={openRefferalSheet}
              />

              <Spacer height={10} />

              <AlreRef
                promptText="Already registered?"
                actionText="Login here"
                onPress={navigateLogin}
              />

              <Spacer height={10} />

              <ThemedBtn
                title="Next"
                onPress={handleNext}
                disabled={!phone}
                visible={true}
                fontSize={FontSizes.sm}
                paddingVertical={14}
                width={"90%"}
              />

              <Spacer height={15} />

              <TermsAgreement
                checked={agree}
                onToggle={handleAgreeToggle}
                onTermsPress={() => navigation.navigate("Terms")}
                onPrivacyPress={() => navigation.navigate("Privacy")}
              />
            </ThemedView>
          </ThemedScrolled>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </>
  );
};

export default SignNum;
