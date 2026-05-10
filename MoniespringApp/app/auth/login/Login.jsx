import React, { useEffect, useState } from "react";
import {
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  InteractionManager,
  ActivityIndicator,
} from "react-native";

import { Colors, GlobalStyles } from "../../constants/Colors";
import { useLoginHandler } from "../hooks/useLoginHandler";
import {
  useRoute,
  useNavigation,
  useIsFocused,
} from "@react-navigation/native";
import { CountryList } from "../../script/countryList/countryList";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import styles from "../styles/loginstyle";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import GlobalInputBx from "../../components/input/GlobalInputBx";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import Spacer from "../../components/themedui/Spacer";
import AlreRef from "../../components/signupLs/AlreRef";

import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";

const Login = ({
  onSuccess: propOnSuccess,
  phonePrefill: propPhonePrefill,
}) => {
  const route = useRoute();
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [selectedCountry, setSelectedCountry] = useState(null);
  const [interactionsComplete, setInteractionsComplete] = useState(false);

  const phonePrefill = propPhonePrefill || route?.params?.phonePrefill || "";

  // UI variations when used as PassRecStart:
  const isPassRecMode = typeof propOnSuccess === "function";

  const {
    emailOrPhone,
    setEmailOrPhone,
    isNextEnabled,
    isLoading,
    loginError,
    showModal,
    modalData,
    handleModalConfirm,
    handleModalCancel,
    handleCloseModal,
    handleNext,
    handleNavigateToSignUp,
    setLoginError,
  } = useLoginHandler(phonePrefill, {
    onSuccess: propOnSuccess,
    mobileOnly: isPassRecMode,
  });

  const isNotFound = modalData?.descCode === "NO_USER_FOUND";
  const isOffline = modalData?.descCode === "OFFLINE";

  const headerTitle = isPassRecMode ? "Recover account" : "Login Moniespring";
  const headereXContent = isPassRecMode
    ? "Let’s help you get back into your account safely."
    : "";
  const primaryButtonTitle = isPassRecMode ? "Send OTP" : "Login";

  // keep input synced when `phonePrefill` changes (e.g. switching back to mobile)
  React.useEffect(() => {
    if (phonePrefill && phonePrefill !== emailOrPhone) {
      setEmailOrPhone(phonePrefill);
    }
  }, [phonePrefill]);

  // ---------- Navigation-based sheet opener (replaces infoModalRef BottomListModal) ----------
  const openInfoSheet = (data = {}) => {
    const payload = data || modalData || {};
    const actionId = `info_${Date.now()}`;

    // register action handlers so BottomSheetModalScreen can call them
    ModalActions[actionId] = {
      onConfirm: () => {
        // close sheet first
        try {
          ModalActions[actionId]?.closeSheet?.();
        } catch (err) {
          console.warn("closeSheet error:", err);
        }
        // then call confirm after small delay
        setTimeout(() => {
          try {
            handleModalConfirm();
          } catch (err) {
            console.warn("handleModalConfirm error:", err);
          }
        }, 50);
      },

      onCancel: () => {
        try {
          handleModalCancel();
        } catch (e) {}
        ModalActions[actionId]?.closeSheet?.();
      },

      onHide: () => {
        try {
          handleCloseModal();
        } catch (e) {}
      },
    };

    const contentProps = {
      sheetTitle:
        payload?.title ||
        (isNotFound ? "No User found" : isOffline ? "Error" : "Note"),
      sheetDescription: payload?.description || "",
      singleBtn: !isNotFound,
      cancelText: isNotFound ? "Cancel" : "",
      confirmText: isNotFound ? "Sign up now" : "Okay",
      showLottie: !!payload?.image,
      lottieSource: payload?.image,
      primaryFillsRest: true,
      primaryIsConfirm: true,
      secondaryWidth: 130,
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

  /* COUNTRYLSIT */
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
          onSelect: (item) => {
            ModalActions[actionId]?.onSelect?.(item);
          },
        },
      },
      sheetHeight: 400,
    });
  };

  // safer opener that waits for interactions to finish before showing sheet
  const openCountryPickerSafely = () => {
    Keyboard.dismiss();

    // prefer InteractionManager over fixed setTimeout
    const task = InteractionManager.runAfterInteractions(() => {
      openCountryPicker();
    });

    // we don't keep a persistent reference here; the runAfterInteractions handle will be cancelled automatically if the component unmounts.
    // if you need to cancel it manually you can store the handle and call handle.cancel()
    return () => {
      if (task && typeof task.cancel === "function") task.cancel();
    };
  };

  // --------- Wait until interactions finish (animations, gestures) before showing heavy UI / opening sheets ----------
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setInteractionsComplete(true);
    });

    return () => {
      if (task && typeof task.cancel === "function") task.cancel();
    };
  }, []);

  // Run focus-only initialization after interactions finished and screen focused
  useEffect(() => {
    if (!isFocused) return;
    if (!interactionsComplete) {
      // schedule to run once interactions complete
      const task = InteractionManager.runAfterInteractions(() => {
        // any focus-only startup logic goes here
        // e.g., analytics, prefetch, lightweight state updates
      });
      return () => {
        if (task && typeof task.cancel === "function") task.cancel();
      };
    }

    // If interactions already done and screen is focused, you can run immediately
    // ... (no-op for now)
  }, [isFocused, interactionsComplete]);

  // If showModal becomes true, defer opening the info sheet until after interactions complete
  useEffect(() => {
    if (!showModal) return;

    if (interactionsComplete) {
      openInfoSheet(modalData);
      return;
    }

    const task = InteractionManager.runAfterInteractions(() => {
      openInfoSheet(modalData);
    });

    return () => {
      if (task && typeof task.cancel === "function") task.cancel();
    };
  }, [showModal, interactionsComplete, modalData]);

  // Render a lightweight placeholder until interactions complete
  if (!interactionsComplete) {
    return (
      <ThemedScrolled>
        <ThemedView
          style={[
            styles.container,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <ActivityIndicator size="small" />
        </ThemedView>
      </ThemedScrolled>
    );
  }

  // ---------- Main UI (renders after interactions complete) ----------
  return (
    <ThemedScrolled>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ThemedView style={styles.container}>
            <ThemedView style={[GlobalStyles.allContainer]}>
              <HeaderlogoTitle
                title={headerTitle}
                contentPrefix={headereXContent}
              />
              <Spacer height={20} />

              <GlobalInputBx
                placeholder={isPassRecMode ? "Mobile No." : "Mobile No./Email"}
                keyboardType={isPassRecMode ? "phone-pad" : "email-address"}
                value={emailOrPhone}
                maxLength={isPassRecMode ? 11 : undefined}
                onChangeText={(text) => {
                  if (isPassRecMode) {
                    const filtered = text.replace(/\D/g, "");
                    setEmailOrPhone(filtered);
                    if (loginError.visible)
                      setLoginError({ visible: false, message: "" });
                    return;
                  }

                  setEmailOrPhone(text);
                  if (loginError.visible)
                    setLoginError({ visible: false, message: "" });
                }}
                showFlag
                countryCode={isPassRecMode ? undefined : "+234"}
                errorVisible={loginError.visible}
                errorMessage={loginError.message}
                errorBackgroundColor={Colors.bgErr}
                errorTextColor={Colors.failed}
                imagePress={!isPassRecMode}
                imageOnPress={openCountryPickerSafely}
                autoFocus={true}
              />
              <Spacer height={20} />

              {/* hide sign-up prompt when in pass-recovery mode */}
              {!isPassRecMode && (
                <AlreRef
                  promptText=" Don't have an account?"
                  actionText="Sign up here"
                  onPress={handleNavigateToSignUp}
                />
              )}

              <Spacer height={25} />
              <ThemedBtn
                title={primaryButtonTitle}
                onPress={handleNext}
                disabled={!isNextEnabled}
                loading={isLoading}
                visible
                paddingVertical={14}
                width={"90%"}
              />
            </ThemedView>
          </ThemedView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ThemedScrolled>
  );
};

export default Login;
