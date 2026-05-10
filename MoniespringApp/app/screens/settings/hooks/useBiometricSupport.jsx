import { useEffect, useState, useCallback } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { Platform, AppState } from "react-native";

export const useBiometricSupport = (usersDocId = null, options = {}) => {
  const { clearKeys = [], deleteKeys = [] } = options;

  const [isSupported, setIsSupported] = useState(false);
  const [biometricType, setBiometricType] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false); // << added

  const mapFriendlyType = (supportedTypes) => {
    if (!Array.isArray(supportedTypes) || supportedTypes.length === 0)
      return null;

    if (Platform.OS === "ios") {
      if (
        supportedTypes.includes(
          LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
        )
      ) {
        return "Face ID";
      }
      if (
        supportedTypes.includes(
          LocalAuthentication.AuthenticationType.FINGERPRINT
        )
      ) {
        return "Touch ID";
      }
      return null;
    }

    if (
      supportedTypes.includes(
        LocalAuthentication.AuthenticationType.FINGERPRINT
      )
    ) {
      return "Fingerprint";
    }

    return null;
  };

  const checkSupport = useCallback(
    async (currentUsersDocId = usersDocId) => {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const supportedTypes =
          await LocalAuthentication.supportedAuthenticationTypesAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();

        const friendly = mapFriendlyType(supportedTypes);

        // UI-visible support: hardware + friendly type (do NOT require enrollment)
        const supported = Boolean(hasHardware) && friendly !== null;

        setIsSupported(supported);
        setBiometricType(friendly);
        setIsEnrolled(Boolean(enrolled)); // << set enrolled state

        if (!supported && currentUsersDocId) {
          for (const k of clearKeys) {
            try {
              await SecureStore.setItemAsync(k, "false");
            } catch (e) {
              console.warn("useBiometricSupport: failed to clear key", k, e);
            }
          }
          for (const k of deleteKeys) {
            try {
              await SecureStore.deleteItemAsync(k);
            } catch (e) {
              console.warn("useBiometricSupport: failed to delete key", k, e);
            }
          }
        }

        return { supported, supportedTypes, isEnrolled: enrolled, friendly };
      } catch (err) {
        console.warn("useBiometricSupport: checkSupport error:", err);
        setIsSupported(false);
        setBiometricType(null);
        setIsEnrolled(false);
        return {
          supported: false,
          supportedTypes: [],
          isEnrolled: false,
          friendly: null,
        };
      }
    },
    [usersDocId, clearKeys, deleteKeys]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await checkSupport(usersDocId);
    })();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkSupport(usersDocId);
      }
    });

    return () => {
      mounted = false;
      subscription.remove?.();
    };
  }, [usersDocId, checkSupport]);

  return {
    isSupported,
    biometricType,
    isEnrolled, // << export it here
    checkSupport,
  };
};

export default useBiometricSupport;
