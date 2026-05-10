// usePaymentBiometricToggle.js (updated)
import { useEffect, useState } from "react";
import { databases } from "../../../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import { verifyPayPin } from "../../../../components/modal/paymentpin/utils/VerifyPayPins";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import Toast from "react-native-toast-message";
import useBiometricSupport from "../../hooks/useBiometricSupport";

const delay = (ms = 900) => new Promise((res) => setTimeout(res, ms));

export const usePaymentBiometricToggle = (usersDocId) => {
  const STORAGE_KEY = `transaction_biometric_enabled_${usersDocId}`;
  const PAYMENT_PIN_KEY = `payment_pin_${usersDocId}`;

  const [isEnabled, setIsEnabled] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const {
    isSupported: isBiometricSupported,
    biometricType,
    isEnrolled,
    checkSupport,
  } = useBiometricSupport(usersDocId, {
    clearKeys: [STORAGE_KEY],
    deleteKeys: [PAYMENT_PIN_KEY],
  });



  useEffect(() => {
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        // use isEnrolled from support hook instead of calling LocalAuthentication here
        setIsEnabled(stored === "true" && Boolean(isEnrolled));
      } catch (err) {
        console.warn("usePaymentBiometricToggle read state failed:", err);
        setIsEnabled(false);
      }
    })();
  }, [usersDocId, isEnrolled]);

  const toggleBiometric = async ({
    forceDisable = false,
    userPin = null,
    forceEnable = false,
  } = {}) => {
    if (!usersDocId) {
      Toast.show({
        type: "customToast",
        text1: "Missing user id. Can't update setting.",
      });
      return false;
    }

    // Disable flow
    if (isEnabled && forceDisable) {
      setShowLoader(true);
      try {
        await delay(700);
        setIsEnabled(false);
        await SecureStore.setItemAsync(STORAGE_KEY, "false");

        try {
          await SecureStore.deleteItemAsync(PAYMENT_PIN_KEY);
        } catch (e) {
          console.warn("Failed to delete stored payment PIN:", e);
        }

        try {
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            usersDocId,
            { transactionBiometric: false }
          );
        } catch (err) {
          console.error(
            "Failed to update transactionBiometric OFF:",
            err?.message ?? err
          );
        }

        return true;
      } catch (err) {
        console.error("Error disabling payment biometric:", err);
        Toast.show({
          type: "customToast",
          text1: "Failed to disable payment fingerprint.",
        });
        return false;
      } finally {
        setShowLoader(false);
      }
    }

    // Enabling flow
    try {
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Toast.show({
          type: "customToast",
          text1:
            "No fingerprint enrolled. Please set one in your phone settings.",
        });
        return false;
      }

      const existingPin = await SecureStore.getItemAsync(PAYMENT_PIN_KEY);
      if (!existingPin && !userPin && !forceEnable) {
        Toast.show({
          type: "customToast",
          text1:
            "Please enter your payment PIN to enable fingerprint payments.",
        });
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Payment ID Verification",
        cancelLabel: "Cancel",
        disableDeviceFallback: true,
      });

      if (!result.success) {
        let errorMsg = "Authentication failed";
        if (result.error === "user_cancel")
          errorMsg = "Fingerprint operation canceled by user";
        if (result.error === "lockout")
          errorMsg = "Too many attempts. Try again later.";
        Toast.show({ type: "customToast", text1: errorMsg });
        console.warn("usePaymentBiometricToggle: local auth failed:", result);
        return false;
      }

      setShowLoader(true);
      try {
        await delay(900);
        setIsEnabled(true);
        await SecureStore.setItemAsync(STORAGE_KEY, "true");

        if (userPin) {
          try {
            await SecureStore.setItemAsync(PAYMENT_PIN_KEY, userPin, {
              keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
            });
          } catch (storeErr) {
            console.error(
              "Error storing payment PIN:",
              storeErr?.message ?? storeErr
            );
            Toast.show({
              type: "customToast",
              text1: "Failed to securely store payment PIN.",
            });
          }
        }

        try {
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            usersDocId,
            { transactionBiometric: true }
          );
        } catch (err) {
          console.error(
            "Failed to update transactionBiometric ON:",
            err?.message ?? err
          );
        }

        setShowModal(true);
        return true;
      } finally {
        setShowLoader(false);
      }
    } catch (err) {
      console.error("togglePaymentBiometric unexpected error:", err);
      Toast.show({
        type: "customToast",
        text1: "An unexpected error occurred.",
      });
      setShowLoader(false);
      return false;
    }
  };

  const authenticateBiometric = async ({
    promptMessage = "Verify fingerprint",
    cancelLabel = "Cancel",
  } = {}) => {
    try {
      const local = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel,
        disableDeviceFallback: true,
      });

      if (!local.success) {
        let errorMsg = "Authentication failed";
        if (local.error === "user_cancel")
          errorMsg = "Fingerprint operation canceled by user";
        if (local.error === "lockout")
          errorMsg = "Too many attempts. Try again later.";
        const cancelled = local.error === "user_cancel";
        Toast.show({ type: "customToast", text1: errorMsg });
        console.warn("usePaymentBiometricToggle: local auth failed:", local);
        return { success: false, cancelled, error: errorMsg };
      }

      // local biometric success — return stored PIN (if any) to the caller
      const storedPin = await SecureStore.getItemAsync(PAYMENT_PIN_KEY);
      if (!storedPin) {
        // caller should show PIN UI
        return { success: true, needPin: true };
      }

      // NOTE: do NOT call verifyPayPin here. Let the caller verify with loader visible.
      return { success: true, storedPin };
    } catch (err) {
      console.error("authenticateBiometric unexpected error:", err);
      return { success: false, error: err?.message || "Auth error" };
    }
  };

  return {
    isBiometricSupported,
    isEnabled,
    toggleBiometric,
    authenticateBiometric,
    biometricType,
    isEnrolled,
    showLoader,
    showModal,
    setShowModal,
    checkSupport,
  };
};

export default usePaymentBiometricToggle;
