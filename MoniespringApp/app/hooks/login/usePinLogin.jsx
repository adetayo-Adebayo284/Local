import { useState, useCallback, useEffect } from "react";
import {
  getAttempts,
  setAttempts,
  startLockout,
  isLockedOut,
  clearLock,
} from "../../utils/login/pinLock";
import ErrorImage from "../../../assets/animations/failed.json";
import SuccessImage from "../../../assets/animations/success.json";
import IconsMap from "../../components/icons/IconsMap";
import { View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import * as Haptics from "expo-haptics";
import CryptoJS from "crypto-js";

export default function usePinLogin(
  loginFunc,
  userIdentifier,
  passRef,
  keypadRef,
  authenticateBiometric,
  mode = "login",
  userId,
  enableLockout = true,
  navigateTo,
  disableBiometric = false
) {
  const [modal, setModal] = useState({
    visible: false,
    desc: "",
    isSuccess: false,
  });
  const [loading, setLoading] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const navigation = useNavigation();
  const [loadingBiometric, setLoadingBiometric] = useState(true);

  const handleCompletePin = useCallback(
    async (pin, isHashed = false) => {
      passRef?.current?.hideKeypad();
      const cleanedPin = pin?.trim?.() ?? pin;

      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 700));

      // Check lockout only if enabled
      if (enableLockout) {
        const lockState = await isLockedOut(userId);
        if (lockState.locked) {
          const minutes = Math.floor(lockState.remaining / 60000);
          const seconds = Math.floor((lockState.remaining % 60000) / 1000);

          setModal({
            visible: true,
            desc: {
              parts: [
                "You have entered an incorrect PIN multiple times. Try again in ",
                {
                  text: `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`,
                  bold: true,
                },
                " minutes.",
              ],
            },
            image: ErrorImage,
          });
          setLoading(false);
          return;
        }
      }

      try {
        // Hash the PIN only if not already hashed
        const pinHash = isHashed
          ? cleanedPin
          : CryptoJS.SHA256(cleanedPin).toString();

        if (mode === "login") {
          await loginFunc(userIdentifier, pinHash, true);

          if (userId && !isHashed) {
            await SecureStore.setItemAsync(`user_pin_${userId}`, pinHash, {
              keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
            });
          }
          await clearLock(userId);
          setModal({
            visible: true,
            desc: "PIN Verified Successfully!",
            isSuccess: true,
            image: SuccessImage,
          });
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } else {
          // Validate input against stored hash
          const storedHash = await SecureStore.getItemAsync(
            `user_pin_${userId}`
          );

          if (!storedHash) {
            setModal({
              visible: true,
              desc: "No stored PIN found. Please log in again.",
              image: ErrorImage,
            });
            setLoading(false);
            return;
          }

          const inputHash = isHashed
            ? cleanedPin
            : CryptoJS.SHA256(cleanedPin).toString();

          if (inputHash !== storedHash) {
            if (enableLockout) {
              // Normal lockout logic
              const attemptsLeft = await getAttempts(userId);
              const newAttempts = attemptsLeft - 1;

              if (newAttempts <= 0) {
                await startLockout(userId);
                setModal({
                  visible: true,
                  desc: {
                    parts: [
                      "You have entered an incorrect PIN multiple times. Try again in ",
                      { text: "2:00", bold: true },
                      " minutes.",
                    ],
                  },
                  image: ErrorImage,
                });
              } else {
                await setAttempts(userId, newAttempts);
                setModal({
                  visible: true,
                  desc: {
                    parts: [
                      "Incorrect PIN. You have ",
                      { text: `${newAttempts}`, bold: true },
                      " attempts left before your account will be locked for 2 minutes.",
                    ],
                  },
                  image: ErrorImage,
                });
              }
            } else {
              // Lockout disabled – always show generic error
              setModal({
                visible: true,
                desc: "You have entered an incorrect PIN.",
                image: ErrorImage,
              });
            }

            setLoading(false);
            return;
          }

          // PIN is correct
          await clearLock(userId);
          await new Promise((resolve) => setTimeout(resolve, 1500));
          if (navigateTo) navigation.navigate(navigateTo);
          else navigation.goBack();
        }
      } catch (err) {
        if (enableLockout) {
          const attemptsLeft = await getAttempts(userId);
          const newAttempts = attemptsLeft - 1;

          if (newAttempts <= 0) {
            await startLockout(userId);
            setModal({
              visible: true,
              desc: {
                parts: [
                  "You have entered an incorrect PIN multiple times. Try again in ",
                  { text: "2:00", bold: true },
                  " minutes.",
                ],
              },
              image: ErrorImage,
            });
          } else {
            await setAttempts(userId, newAttempts);
            setModal({
              visible: true,
              desc: {
                parts: [
                  "Incorrect PIN. You have ",
                  { text: `${newAttempts}`, bold: true },
                  " attempts left before your account will be locked for 2 minutes.",
                ],
              },
              image: ErrorImage,
            });
          }
        } else {
          setModal({
            visible: true,
            desc: "You have entered an incorrect PIN.",
            image: ErrorImage,
          });
        }
      }

      setLoading(false);
    },
    [loginFunc, userIdentifier, mode, userId, enableLockout, navigateTo]
  );

  const closeModal = useCallback(() => {
    setModal((prev) => ({ ...prev, visible: false }));

    if (!modal.isSuccess) {
      passRef?.current?.resetInputs();
      setTimeout(() => {
        setModal({ visible: false, desc: "", isSuccess: false });
      }, 300);
    } else {
      // Wait for modal animation to finish
      setTimeout(() => {
        setModal({ visible: false, desc: "", isSuccess: false });
        setLoading(true);
      }, 300);
    }
  }, [modal]);

  const tryBiometricAuth = async () => {
    const result = await authenticateBiometric();
    if (result.success) {
      const storedHash = await SecureStore.getItemAsync(`user_pin_${userId}`);
      if (storedHash) {
        handleCompletePin(storedHash, true);
      }
    }
  };

  useEffect(() => {
    const checkBiometric = async () => {
      if (disableBiometric || !userId) {
        setIsBiometricEnabled(false);
        setLoadingBiometric(false);
        return;
      }

      const enabled = await SecureStore.getItemAsync(
        `biometric_enabled_${userId}`
      );
      const isEnabled = enabled === "true";
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (isEnabled && !isEnrolled) {
        await SecureStore.deleteItemAsync(`user_pin_${userId}`);
      }

      const shouldUseBiometric = isEnabled && isEnrolled;
      setIsBiometricEnabled(shouldUseBiometric);
      setLoadingBiometric(false);

      if (shouldUseBiometric) {
        setTimeout(() => {
          tryBiometricAuth();
        }, 500);
      }
    };

    checkBiometric();
  }, [userId]);

  function maskPhone(phone) {
    if (!phone) return null;
    let normalized = phone.replace(/\D/g, "");
    if (normalized.length === 10) normalized = "0" + normalized;
    if (normalized.length !== 11) return null;
    const start = normalized.slice(0, 3);
    const end = normalized.slice(-3);
    return `(${start}****${end})`;
  }

  function renderHiddenAcnt(count = 4) {
    const AsteriksIcon = IconsMap.Asteriks;
    return (
      <View
        style={{ flexDirection: "row", marginHorizontal: 3, marginBottom: 5 }}
      >
        {Array.from({ length: count }).map((_, index) => (
          <AsteriksIcon key={index} size={12} />
        ))}
      </View>
    );
  }

  return {
    modal,
    loading,
    setLoading,
    isBiometricEnabled,
    loadingBiometric,
    handleCompletePin,
    closeModal,
    maskedPhone: maskPhone(userIdentifier),
    renderHiddenAcnt,
    tryBiometricAuth,
  };
}
