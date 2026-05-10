import { useState, useCallback, useEffect, useRef } from "react";
import {
  getAttempts,
  setAttempts,
  startLockout,
  isLockedOut,
  clearLock,
} from "../../utils/login/pinLock";
import { View, InteractionManager } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { verifyPasscodePin } from "../utils/VerifyPasscodePin";
import { navigationRef } from "../../navigation/NavigationService";
import { useUser } from "../../context/user/usercontext/UserContext";
import networkErrImg from "../../../assets/animations/netErr.json";
import ErrorImage from "../../../assets/animations/failed.json";
import SuccessImage from "../../../assets/animations/success.json";
import IconsMap from "../../components/icons/IconsMap";

import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import * as Haptics from "expo-haptics";

/**
 * usePinLogin hook — same behavior but with additional debug logs to trace the passcode flow.
 */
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
  disableBiometric = false,
  onSuccess,
  replaceOnSuccess = false,
  showLoader, // ← new
  hideLoader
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
  const biometricAttemptedRef = useRef(false);
  const {
    user,
    ready: userReady,
    loading: userLoading,
    getCurrentUser,
  } = useUser();

  const modalRef = useRef(modal);
  useEffect(() => {
    modalRef.current = modal;
  }, [modal]);

  const closingRef = useRef(false);
  const suppressShowRef = useRef(false); // prevents immediate re-show of loader after hide

  async function waitForNavigationReady(timeout = 2000, interval = 50) {
    const start = Date.now();
    while (!navigationRef.isReady()) {
      if (Date.now() - start > timeout) {
        console.warn(
          "[waitForNavigationReady] navigationRef not ready after timeout"
        );
        return false;
      }
      await new Promise((r) => setTimeout(r, interval));
    }
    return true;
  }

  // safe wrapper to avoid "Invalid task of type: undefined" from InteractionManager
  async function safeRunAfterInteractions(fallbackMs = 120) {
    try {
      await new Promise((resolve) =>
        InteractionManager.runAfterInteractions(() => {
          try {
            resolve();
          } catch (inner) {
            console.warn("[safeRunAfterInteractions] inner failed:", inner);
            resolve();
          }
        })
      );
    } catch (e) {
      console.warn("[safeRunAfterInteractions] InteractionManager failed:", e);
      await new Promise((r) => setTimeout(r, fallbackMs));
    }
  }

  const handleCompletePin = useCallback(
    async (pin, isHashed = false) => {
      passRef?.current?.hideKeypad();
      const cleanedPin = pin?.trim?.() ?? pin;

      async function safeHideLoader(waitMs = 160) {
        try {
          const maybePromise = hideLoader?.();
          if (maybePromise && typeof maybePromise.then === "function") {
            // hideLoader returns a promise that resolves when hide animation finishes
            await maybePromise;
          } else {
            // give time for hide animation to start/finish and paint to complete
            await new Promise((r) => setTimeout(r, waitMs));
          }
          // ensure UI interactions/animations complete before continuing
          await safeRunAfterInteractions();
        } catch (e) {
          console.warn("[usePinLogin] safeHideLoader failed:", e);
        }
      }

      // Helper: hide loader safely then navigate
      async function safeNavigate() {
        try {
          await safeHideLoader();

          if (navigateTo) {
            if (replaceOnSuccess) {
              navigation.replace(
                typeof navigateTo === "string" ? navigateTo : navigateTo.name,
                navigateTo.params || {}
              );
            } else {
              navigation.navigate(
                typeof navigateTo === "string" ? navigateTo : navigateTo.name,
                navigateTo.params || {}
              );
            }
          } else if (navigation?.canGoBack && navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.reset({ index: 0, routes: [{ name: "Tabs" }] });
          }
        } catch (navErr) {
          console.warn("[usePinLogin] safeNavigate failed:", navErr);
          // fallback: try immediate navigation
          try {
            if (navigateTo) {
              navigation.navigate(
                typeof navigateTo === "string" ? navigateTo : navigateTo.name,
                navigateTo.params || {}
              );
            }
          } catch (e) {
            console.warn("[usePinLogin] fallback navigation failed:", e);
          }
        }
      }

      try {
        if (!suppressShowRef.current) {
          showLoader?.();
        } else {
          console.log(
            "[usePinLogin] suppressed showLoader due to recent modal"
          );
        }
      } catch (e) {
        console.warn("[usePinLogin] showLoader call failed:", e);
      }
      await new Promise((resolve) => setTimeout(resolve, 700));

      // Early lockout check
      if (enableLockout) {
        try {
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
                    text: `${minutes}:${
                      seconds < 10 ? `0${seconds}` : seconds
                    }`,
                    bold: true,
                  },
                  " minutes.",
                ],
              },
              image: ErrorImage,
            });
            // hide quickly, no need to await full animation for this error path
            hideLoader?.();
            return;
          }
        } catch (lockErr) {
          console.warn("[usePinLogin] isLockedOut threw:", lockErr);
          // Even if lock check fails, don't leave loader hanging
          hideLoader?.();
          setModal({
            visible: true,
            desc: "Something went wrong. Please try again.",
            image: ErrorImage,
          });
          return;
        }
      }

      try {
        if (isHashed) {
          throw new Error("Biometric hash verification not supported yet.");
        }

        let dynamicUserDocId = user?.usersDocId || userId;
        if (mode === "login" && !dynamicUserDocId) {
          dynamicUserDocId = userIdentifier;
        }

        const result = await verifyPasscodePin({
          pin: cleanedPin,
          userDocId: dynamicUserDocId,
        });

        if (!result.success) {
          throw new Error(result.data?.error || result.error || "Invalid PIN");
        }

        // ——— LOGIN MODE ———
        if (mode === "login") {
          try {
            console.log("[usePinLogin] PIN login started", { userIdentifier });

            await loginFunc(
              userIdentifier,
              cleanedPin,
              getCurrentUser,
              false, // deferUserRefresh
              false // forceNewSession (blocks double-login)
            );

            // SUCCESS — ONLY RUNS IF NO ACTIVE SESSION
            await safeHideLoader(120);

            // Prevent loader re-show for a short window
            suppressShowRef.current = true;
            setTimeout(() => {
              suppressShowRef.current = false;
            }, 800);

            setModal({
              visible: true,
              desc: "PIN Verified Successfully!",
              isSuccess: true,
              image: SuccessImage,
            });

            try {
              await clearLock(userId);
            } catch (_) {}

            try {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            } catch (_) {}

            return; // Modal handles navigation
          } catch (err) {
            // ——— ACTIVE SESSION → redirect to SessionLoginScrn ———
            if (err?.message === "ACTIVE_SESSION_DETECTED") {
              console.log(
                "[usePinLogin] Active session detected → redirecting"
              );

              suppressShowRef.current = true;
              const resetTimer = setTimeout(() => {
                suppressShowRef.current = false;
              }, 1200);

              try {
                await safeHideLoader(0);
              } catch {
                try {
                  hideLoader?.();
                } catch (_) {}
              }

              const meta = err.meta || {};
              const params = {
                userIdentifier: meta.userIdentifier || userIdentifier,
                existingSessionId: meta.existingSessionId || null,
                passcodeHash: meta.passcodeHash || cleanedPin,
              };

              if (navigationRef.isReady()) {
                navigationRef.navigate("SessionLoginScrn", params);
              }

              await safeRunAfterInteractions();
              return;
            }

            // ——— Any other error ———
            throw err;
          }
        }

        // ——— NON-LOGIN MODE (unlock, etc.) ———
        else {
          try {
            await clearLock(userId);
          } catch (_) {}

          if (typeof onSuccess === "function") {
            // call callback then hide loader and return
            await onSuccess(cleanedPin);
            try {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            } catch (_) {}
            // ensure loader hide completes before returning
            await safeHideLoader();
            return;
          }

          // small pause to allow modal transitions/UX to settle
          await new Promise((r) => setTimeout(r, 300));

          // Navigation: hide loader first, wait for interactions to end, then navigate
          await safeNavigate();

          try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          } catch (_) {}

          return;
        }
      } catch (err) {
        // ——— ALL ERROR PATHS END UP HERE ———
        if (err === "ACTIVE_SESSION_DETECTED_HANDLED") {
          hideLoader?.();
          return;
        }

        // Ensure loader is hidden quickly before showing error UI
        hideLoader?.();

        if (
          err?.message?.includes?.("Invalid PIN") ||
          err?.message?.includes?.("Invalid passcode") ||
          err?.message?.includes?.("INVALID_PASSCODE") ||
          err?.message?.includes?.("Invalid credentials")
        ) {
          if (enableLockout) {
            try {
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
                      " attempts left before lockout.",
                    ],
                  },
                  image: ErrorImage,
                });
              }
            } catch (attemptErr) {
              console.error(
                "[usePinLogin] error updating attempts:",
                attemptErr
              );
              setModal({
                visible: true,
                desc: "You have entered an incorrect PIN.",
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
        } else {
          // Network or unknown error
          setModal({
            visible: true,
            desc: "Please check your network connection and try again.",
            image: networkErrImg,
            singleBtn: true,
            confirmText: "Retry",
          });
        }
        return;
        // NO finally needed — loader is hidden on all error branches above
      }
    },
    [
      loginFunc,
      userIdentifier,
      userId,
      enableLockout,
      mode,
      user,
      navigateTo,
      navigation,
      userReady,
      userLoading,
      getCurrentUser,
      onSuccess,
      replaceOnSuccess,
      showLoader,
      hideLoader,
    ]
  );

  // ——— closeModal ———
  const closeModal = useCallback(() => {
    console.log(" CLOSEMODAL CALLED - SUCCESS MODAL ABOUT TO CLOSE");

    if (closingRef.current) {
      console.log("closeModal already running, blocked duplicate");
      return;
    }
    closingRef.current = true;

    const isSuccess = modalRef.current?.isSuccess;
    console.log("Is this a success modal?", isSuccess);

    if (!isSuccess) {
      passRef?.current?.resetInputs();
      setTimeout(() => {
        setModal({ visible: false, desc: "", isSuccess: false });
        closingRef.current = false;
      }, 300);
      return;
    }

    if (mode === "login") {
      (async () => {
        try {
          // 1. HIDE LOADER FIRST
          await safeRunAfterInteractions();
          hideLoader?.();

          suppressShowRef.current = true;
          const suppressReset = setTimeout(() => {
            suppressShowRef.current = false;
          }, 800);

          // 2. NAVIGATE TO TABS IMMEDIATELY — BEFORE USER REFRESH
          const navReady = await waitForNavigationReady();
          if (navReady) {
            navigationRef.reset({
              index: 0,
              routes: [{ name: "Tabs" }],
            });
            console.log("[closeModal] NAVIGATION TO TABS DONE FIRST");
          }

          // 3. NOW refresh user — AFTER navigation is committed
          try {
            if (typeof getCurrentUser === "function") {
              console.log(
                "[closeModal] calling getCurrentUser() AFTER navigation"
              );
              await getCurrentUser();
            }
          } catch (e) {
            console.warn("[closeModal] getCurrentUser failed (non-fatal):", e);
          }

          // 4. Finally hide modal
          setModal({ visible: false, desc: "", isSuccess: false });
          closingRef.current = false;
          clearTimeout(suppressReset);

          console.log("LOGIN FLOW COMPLETE - USER REFRESHED AFTER NAVIGATION");
        } catch (err) {
          // cleanup
        }
      })();
    } else {
      setModal({ visible: false, desc: "", isSuccess: false });
      closingRef.current = false;
    }
  }, [mode, hideLoader, getCurrentUser, navigation]);

  // at the bottom of your usePinLogin hook
  useEffect(() => {
    if (modal.isSuccess && modal.visible) {
      const timer = setTimeout(() => {
        closeModal();
      }, 2000); // wait a short moment so user sees modal
      return () => clearTimeout(timer);
    }
  }, [modal.isSuccess, modal.visible, closeModal]);

  const tryBiometricAuth = async () => {
    try {
      const result = await authenticateBiometric();
      if (!result.success) {
        return {
          success: false,
          error: result.error || "Authentication failed",
        };
      }

      const storedPin = await SecureStore.getItemAsync(`user_pin_${userId}`);
      if (!storedPin) return { success: false, needPin: true };

      await handleCompletePin(storedPin, false);
      return { success: true };
    } catch (err) {
      console.error("tryBiometricAuth unexpected error:", err);
      return { success: false, error: err.message };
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

      if (shouldUseBiometric && !biometricAttemptedRef.current) {
        biometricAttemptedRef.current = true;
        setTimeout(async () => {
          const tryResult = await tryBiometricAuth();
          if (tryResult && tryResult.needPin) {
            console.log(
              "[usePinLogin] Biometric auth requested but no stored pin"
            );
          }
        }, 500);
      }
    };

    checkBiometric();
  }, [userId, disableBiometric]);

  function maskPhone(phone) {
    if (!phone) return null;
    let normalized = phone.replace(/\D/g, "");
    if (normalized.length === 10) normalized = "0" + normalized;
    if (normalized.length !== 11) return null;
    const start = normalized.slice(0, 3);
    const end = normalized.slice(-4);
    return `${start}****${end}`;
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
