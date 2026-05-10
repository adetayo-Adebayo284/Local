// useBiometricToggle.js (updated)
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { databases } from "../../../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import Toast from "react-native-toast-message";
import * as LocalAuthentication from "expo-local-authentication";
import useBiometricSupport from "../../hooks/useBiometricSupport";

/* small UX delay helper */
const delay = (ms = 1500) => new Promise((res) => setTimeout(res, ms));

export const useBiometricToggle = (usersDocId) => {
  const STORAGE_KEY = `biometric_enabled_${usersDocId}`;

  const [isEnabled, setIsEnabled] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // reuse shared support hook, and instruct it which keys to clear when unsupported
  const {
    isSupported: isBiometricSupported,
    biometricType,
    isEnrolled,
    checkSupport,
  } = useBiometricSupport(usersDocId, {
    clearKeys: [STORAGE_KEY],
    deleteKeys: usersDocId ? [`user_pin_${usersDocId}`] : [],
  });

  // Sync enabled from SecureStore (and enrollment)
  useEffect(() => {
    (async () => {
      try {
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        setIsEnabled(stored === "true" && Boolean(isEnrolled));
      } catch (err) {
        console.warn("useBiometricToggle: error reading stored state:", err);
      }
    })();
  }, [usersDocId]);

  const toggleBiometric = async ({
    forceDisable = false,
    userPin = null,
  } = {}) => {
    if (!usersDocId) {
      console.warn("Missing usersDocId — can't update biometricEnabled");
      Toast.show({
        type: "customToast",
        text1: "Unable to update biometric setting (missing user id).",
      });
      return false;
    }

    // Disable flow
    if (isEnabled && forceDisable) {
      setShowLoader(true);
      try {
        await delay(800);
        setIsEnabled(false);
        await SecureStore.setItemAsync(STORAGE_KEY, "false");

        try {
          await SecureStore.deleteItemAsync(`user_pin_${usersDocId}`);
        } catch (e) {
          console.warn(
            "Failed to delete stored PIN during disable:",
            e?.message ?? e
          );
        }

        try {
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            usersDocId,
            { loginBiometric: false }
          );
        } catch (err) {
          console.error(
            "Failed to update biometricEnabled OFF:",
            err?.message ?? err
          );
        }

        return true;
      } catch (err) {
        console.error("Error while disabling biometric:", err);
        Toast.show({
          type: "customToast",
          text1: "Failed to disable fingerprint login.",
        });
        try {
          const stored = await SecureStore.getItemAsync(STORAGE_KEY);
          setIsEnabled(stored === "true");
        } catch (_) {}
        return false;
      } finally {
        setShowLoader(false);
      }
    }

    // Enable flow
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

      const existingPin = await SecureStore.getItemAsync(
        `user_pin_${usersDocId}`
      );
      if (!existingPin && !userPin) {
        Toast.show({
          type: "customToast",
          text1: "Please enter your PIN to enable fingerprint login.",
        });
        console.warn(
          "toggleBiometric: no existing PIN and no userPin passed for user:",
          usersDocId
        );
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify fingerprint to enable login",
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
        console.warn("toggleBiometric: local auth failed:", result);
        return false;
      }

      setShowLoader(true);
      try {
        await delay(1200);
        setIsEnabled(true);
        await SecureStore.setItemAsync(STORAGE_KEY, "true");

        if (userPin) {
          try {
            await SecureStore.setItemAsync(`user_pin_${usersDocId}`, userPin, {
              keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
            });
          } catch (storeErr) {
            console.error(
              "Error storing user PIN for biometric:",
              storeErr?.message ?? storeErr
            );
            Toast.show({
              type: "customToast",
              text1: "Failed to securely store PIN.",
            });
          }
        }

        try {
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            usersDocId,
            { loginBiometric: true }
          );
        } catch (err) {
          console.error(
            "Failed to update biometricEnabled ON:",
            err?.message ?? err
          );
        }

        setShowModal(true);
        return true;
      } finally {
        setShowLoader(false);
      }
    } catch (err) {
      console.error("toggleBiometric unexpected error:", err);
      Toast.show({
        type: "customToast",
        text1: "An unexpected error occurred.",
      });
      setShowLoader(false);
      return false;
    }
  };

  const authenticateBiometric = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify Fingerprint",
        cancelLabel: "Cancel",
        disableDeviceFallback: true,
      });

      if (result.success) {
        return { success: true };
      }

      let errorMsg = "Authentication failed";
      if (result.error === "user_cancel")
        errorMsg = "Fingerprint operation canceled by user";
      if (result.error === "lockout")
        errorMsg = "Too many attempts. Try again later.";

      Toast.show({ type: "customToast", text1: errorMsg });
      return { success: false, error: errorMsg };
    } catch (err) {
      console.error("authenticateBiometric error:", err);
      Toast.show({
        type: "customToast",
        text1: "Biometric authentication error.",
      });
      return { success: false, error: String(err) };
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
    checkSupport, // expose if consumers want to force a re-check
  };
};

export default useBiometricToggle;
