// useBiometricToggle.jsx
import { useEffect, useState } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { databases } from "../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import Toast from "react-native-toast-message";

export const useBiometricToggle = (usersDocId) => {
  const STORAGE_KEY = `biometric_enabled_${usersDocId}`;
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricType, setBiometricType] = useState(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      setIsBiometricSupported(hasHardware);
      setBiometricType(Platform.OS === "ios" ? "Touch ID" : "Fingerprint");
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const stored = await SecureStore.getItemAsync(STORAGE_KEY);
      setIsEnabled(stored === "true" && isEnrolled);
    })();
  }, [usersDocId]);

  const toggleBiometric = async ({
    forceDisable = false,
    userPin = null,
  } = {}) => {
    if (!usersDocId) {
      console.warn("Missing usersDocId — can't update biometricEnabled");
      return false;
    }

    if (isEnabled && forceDisable) {
      setShowLoader(true);
      setTimeout(async () => {
        setIsEnabled(false);
        await SecureStore.setItemAsync(STORAGE_KEY, "false");

        try {
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            usersDocId,
            { loginBiometric: false }
          );
        } catch (err) {
          console.error("Failed to update biometricEnabled OFF:", err.message);
        }

        setShowLoader(false);
      }, 1000);
      return true;
    }

    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) {
      Toast.show({
        type: "customToast",
        text1:
          "No fingerprint enrolled. Please set one in your phone settings.",
      });

      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Verify fingerprint to enable login",
      cancelLabel: "Cancel",
      disableDeviceFallback: true,
    });

    if (result.success) {
      setShowLoader(true);
      setTimeout(async () => {
        setIsEnabled(true);
        await SecureStore.setItemAsync(STORAGE_KEY, "true");

        if (userPin) {
          await SecureStore.setItemAsync(`user_pin_${usersDocId}`, userPin, {
            keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
          });
        }

        try {
          await databases.updateDocument(
            APPWRITE_DATABASE_ID,
            APPWRITE_USERS_COLLECTION_ID,
            usersDocId,
            { loginBiometric: true }
          );
        } catch (err) {
          console.error("Failed to update biometricEnabled ON:", err.message);
        }

        setShowLoader(false);
        setShowModal(true);
      }, 1500);

      return true;
    } else {
      let errorMsg = "Authentication failed";
      if (result.error === "user_cancel")
        errorMsg = "Fingerprint operation canceled by user";
      if (result.error === "lockout")
        errorMsg = "Too many attempts. Try again later.";

      Toast.show({
        type: "customToast",
        text1: errorMsg,
      });

      return false;
    }
  };

  const authenticateBiometric = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Verify Fingerprint",
      cancelLabel: "Cancel",
      disableDeviceFallback: true,
    });

    if (result.success) {
      return { success: true };
    } else {
      let errorMsg = "Authentication failed";
      if (result.error === "user_cancel")
        errorMsg = "Fingerprint operation canceled by user";
      if (result.error === "lockout")
        errorMsg = "Too many attempts. Try again later.";

      Toast.show({
        type: "customToast",
        text1: errorMsg,
        
      });

      return { success: false, error: errorMsg };
    }
  };

  return {
    isBiometricSupported,
    isEnabled,
    toggleBiometric,
    authenticateBiometric,
    biometricType,

    showLoader,
    showModal,
    setShowModal,
  };
};
