import React, { useState, useEffect } from "react";
import { StyleSheet, Platform, Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { spacing } from "../../../utils/responsive/Spacing";
import { useUser } from "../../../context/user/usercontext/UserContext";
import { verifyPayPin } from "../../../components/modal/paymentpin/utils/VerifyPayPins";
import { usePaymentBiometricToggle } from "./paymentBiometric/usePayBiometricToggle";
import { usePaymentPin } from "../../../components/modal/paymentpin/context/PaymentPinContext";
import { checkAndCachePaymentPin } from "../../../components/modal/paymentmodal/utils/checkAndCachePaymentPin";
import { ModalActions } from "../../../components/customBottmSheet/utils/ModalActions";
import CustomSwitch from "../../../components/switch/CustomSwitch";
import ThemedView from "../../../components/themedui/ThemedView";
import SetMenuLs from "../components/SetMenuLs";
import Spacer from "../../../components/themedui/Spacer";
import Toast from "react-native-toast-message";

const Paymenu = () => {
  const navigation = useNavigation();
  const { user } = useUser();
  const { hasPaymentPin, updatePaymentPin } = usePaymentPin();
  const usersDocId = user?.usersDocId ?? null;

  const showLoader = (dbg = false) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  // Payment biometric hook
  const {
    isBiometricSupported,
    isEnabled,
    toggleBiometric,
    biometricType,
    isEnrolled,
    showModal,
    setShowModal,
  } = usePaymentBiometricToggle(usersDocId);

  // ==============================================
  // NEW REUSABLE PAYMENT PIN SHEET OPENER
  // ==============================================
  const openPaymentPinSheet = ({
    title = "Enter payment PIN",
    onConfirm,
  }) => {
    const actionId = `payment_pin_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async (pin) => {
        // STEP 1: FORCE CLOSE THE SHEET IMMEDIATELY (no matter what happens next)
        setTimeout(async () => {
          // STEP 2: After 50ms delay (sheet is gone), run your actual logic
          try {
            await onConfirm(pin);
          } catch (err) {
            console.warn("Deferred onConfirm error:", err);
          }
        }, 200);
        return true; 
      },
    };

    navigation.navigate("PaymentPinSheet", {
      actionId,
      contentProps: {
        sheetTitle: title,
      },
      dbgOut: true,
    });
  };

  // ==============================================
  // ERROR MODAL (wrong PIN)
  // ==============================================
  const handlePaymentErr = (retryCallback = () => {}) => {
    const actionId = `error_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        showLoader(true);
        setTimeout(() => {
          hideLoader();
          retryCallback();
        }, 250);
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbgOut: true,
      dbg: true,
      dbgPan: true,
      sheetType: "paymentPinIncorrect",
      dynamic: { retries: 5 },
    });
  };

  // ==============================================
  // 1. ENABLE BIOMETRIC → VERIFY PIN
  // ==============================================
  const requestPaymentPinForBiometric = () => {
    openPaymentPinSheet({
      title: "Verify your payment PIN",
      showForgot: true,
      onConfirm: async (enteredPin) => {
        showLoader(true);

        try {
          const response = await verifyPayPin({
            pin: enteredPin,
            userDocId: usersDocId,
          });

          if (!response?.success || response?.data?.error === "Invalid PIN") {
            hideLoader();
            // 200ms delay so user sees sheet fully disappear + loader hides cleanly
            setTimeout(() => {
              handlePaymentErr(requestPaymentPinForBiometric);
            }, 200);
            return;
          }

          // SUCCESS
          await toggleBiometric({ userPin: enteredPin, forceEnable: true });
          hideLoader();
        } catch (err) {
          hideLoader();
          setTimeout(() => {
            handlePaymentErr(requestPaymentPinForBiometric);
          }, 200);
        }
      },
    });
  };

  const requestOldPinForChange = () => {
    openPaymentPinSheet({
      title: "Enter current payment PIN",
      showForgot: false,
      onConfirm: async (enteredPin) => {
        showLoader(true);

        try {
          const response = await verifyPayPin({
            pin: enteredPin,
            userDocId: usersDocId,
          });

          if (!response?.success || response?.data?.error === "Invalid PIN") {
            hideLoader();
            setTimeout(() => {
              handlePaymentErr(requestOldPinForChange);
            }, 200);
            return;
          }

          // SUCCESS → go to new PIN setup
          hideLoader();
          navigation.navigate("PaymentPinSetup");
        } catch (err) {
          hideLoader();
          setTimeout(() => {
            handlePaymentErr(requestOldPinForChange);
          }, 200);
        }
      },
    });
  };
  // ==============================================
  // BIOMETRIC CONFIRMATION SHEET (same as before)
  // ==============================================
  const [disableSwitch, setDisableSwitch] = useState(false);

  const openBiometricSheet = () => {
    const isDisable = disableSwitch;
    const actionId = `biometric_${Date.now()}`;
    const contentProps = {
      sheetTitle: isDisable ? "Disable fingerprint?" : "Enabled successfully",
      sheetDescription: isDisable
        ? "Are you sure you want to disable fingerprint payment?"
        : `Pay with ${biometricType} has been enabled.`,
      singleBtn: !isDisable,
      confirmText: isDisable ? "Disable" : "Okay",
      cancelText: isDisable ? "No" : "",
      primaryFillsRest: true,
      primaryIsConfirm: true,
    };

    ModalActions[actionId] = {
      onConfirm: async () => {
        if (isDisable) {
          await ModalActions[actionId]?.closeSheet?.();
          showLoader();
          await new Promise((res) => setTimeout(res, 1000));
          await toggleBiometric({ forceDisable: true });
          hideLoader();
        }
        setDisableSwitch(false);
        setShowModal(false);
      },
      onCancel: async () => {
        setDisableSwitch(false);
        setShowModal(false);
        await ModalActions[actionId]?.closeSheet?.();
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps,
      dbgOut: true,
      dbg: true,
      dbgPan: true,
    });
  };

  const openFingerprintSettings = () => {
    if (Platform.OS === "android") {
      Linking.openSettings();
    } else {
      Linking.openURL("App-Prefs:");
    }
  };

  useEffect(() => {
    if (showModal) {
      openBiometricSheet();
      setShowModal(false);
    }
  }, [showModal]);

  // ==============================================
  // MENU DATA
  // ==============================================
  const menuData = [
    {
      items: [
        {
          id: "1",
          title: "Change payment PIN",
          onPress: requestOldPinForChange,
        },
        { id: "2", title: "Forgot Payment PIN", screen: "PrivacyScreen" },
      ],
    },
  ];

  if (isBiometricSupported && usersDocId) {
    menuData.push({
      items: [
        {
          id: "4",
          title: `Pay with ${biometricType}`,
          toggleFp: (
            <CustomSwitch
              value={isEnabled}
              onValueChange={async (val) => {
                if (!usersDocId) {
                  Toast.show({
                    type: "customToast",
                    text1: "Missing user id. Can't enable fingerprint.",
                  });
                  return;
                }

                // TURN OFF
                if (!val) {
                  setDisableSwitch(true);
                  setShowModal(true);
                  return;
                }

                // TURN ON — check enrollment
                if (!isEnrolled) {
                  Toast.show({
                    type: "customToast",
                    text1: "You have not set any fingerprint on this device.",
                  });
                  return;
                }

                // Check if PIN exists
                showLoader(true);
                try {
                  const pinExists = await checkAndCachePaymentPin(usersDocId, {
                    forceServer: true,
                  });
                  updatePaymentPin(pinExists);

                  if (!pinExists) {
                    hideLoader();
                    setTimeout(() => {
                      navigation.navigate("PaymentPinReminder", {});
                    }, 200);

                    return;
                  }

                  hideLoader();
                  setTimeout(() => {
                    requestPaymentPinForBiometric();
                  }, 200);
                } catch (err) {
                  console.error("Error checking payment PIN:", err);
                  hideLoader();
                  Toast.show({
                    type: "customToast",
                    text1: "Could not verify payment PIN. Try again.",
                  });
                }
              }}
            />
          ),
        },
      ],
    });
  }

  return (
    <ThemedView style={styles.container}>
      <Spacer height={20} />
      <SetMenuLs menuData={menuData} showIcons={false} showLogout={false} />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.pH12,
  },
});

export default Paymenu;
