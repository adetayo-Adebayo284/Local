import { useState, useEffect, useCallback, useRef } from "react";
import { BackHandler, Keyboard } from "react-native";
import {
  useNavigation,
  usePreventRemove,
  useFocusEffect,
  useIsFocused,
} from "@react-navigation/native";
import { resetRoot, navigationRef } from "../../navigation/NavigationService";
import Toast from "react-native-toast-message";

import {
  verifyNumOtpCode,
  verifyPhoneAndSendOtp,
  verifyEmailAndSendOtp,
  verifyEmailOtpCode,
} from "../functions/verifyFuntion";

const otpSuccessImage = require("../../../assets/animations/Successex.json");
const otpFailedImage = require("../../../assets/animations/failed.json");

/**
 * Unified OTP handler for phone & email flows.
 *
 * Options:
 *  - passRef, keypadRef
 *  - startCountdown (bool)
 *  - exitImage
 *  - toastMessage
 *  - phoneParam / emailParam
 *  - onSuccessNavigateTo
 *  - initialOtpSent, initialDevOtp, initialOtpExpires
 *  - contactType: "phone" | "email"
 *  - mode: custom mode forwarded to server (e.g. "register", "changeEmail")
 */
const useUnifiedOtpHandler = ({
  passRef,
  keypadRef,
  startCountdown = true,
  exitImage = null,
  toastMessage = "A verification code has been sent",
  phoneParam = "",
  emailParam = "",
  onSuccessNavigateTo = "SignAddress",
  initialOtpSent = false,
  initialDevOtp = null,
  initialOtpExpires = undefined,
  contactType = undefined, // "phone" | "email"
  channel = undefined, // alternative name
  mode = "register", // forwarded to server
  onVerified = undefined,
  successVisibleMs = 1200,
  postCloseNavigateDelayMs = 600,
  disableFocusEffect = false,
} = {}) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const showLoader = (dbg = true) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const enablePreventRemove = mode === "register";

  // normalize channel: priority contactType -> channel -> fallback to phoneParam/emailParam guess
  let _channel = contactType || channel;
  if (!_channel) {
    if (phoneParam) _channel = "phone";
    else if (emailParam) _channel = "email";
    else _channel = "phone";
  }
  _channel = String(_channel).toLowerCase() === "email" ? "email" : "phone";

  const isPhoneChannel = _channel === "phone";

  const isSendingRef = useRef(false);
  const didInitial = useRef(false); // guard to ensure single initial send

  const [lastDevOtp, setLastDevOtp] = useState(initialDevOtp ?? null);
  const [showToast, setShowToast] = useState(false);

  const [loading, setLoading] = useState(false);
  const [otpSeconds, setOtpSeconds] = useState(
    typeof initialOtpExpires === "number" ? initialOtpExpires : 60
  );

  const [shouldStartCounter, setShouldStartCounter] = useState(false);
  const [showCountdownUI, setShowCountdownUI] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({
    title: "",
    description: "",
    isSuccess: false,
    isExitPrompt: false,
    image: null,
  });

  const [pendingAction, setPendingAction] = useState(null);
  const [shouldGoBack, setShouldGoBack] = useState(false);

  const computeContactDisplay = (raw) => {
    if (!raw) return "";
    if (isPhoneChannel) {
      return raw.startsWith("+") ? raw : `+234${raw}`;
    }
    return raw;
  };

  const showOtpToast = useCallback(
    (customText, opts = {}) => {
      const contactRaw = (isPhoneChannel ? phoneParam : emailParam) || "";
      const contactDisplay = computeContactDisplay(contactRaw);

      let messageToShow = customText ?? toastMessage ?? "";

      if (!messageToShow) {
        messageToShow = contactDisplay
          ? isPhoneChannel
            ? `A verification code has been sent to your mobile number ${contactDisplay}`
            : `A verification code has been sent to your email ${contactDisplay}`
          : isPhoneChannel
          ? "A verification code has been sent to your mobile number"
          : "A verification code has been sent to your email";
      } else {
        const containsContact =
          (contactDisplay && messageToShow.includes(contactDisplay)) ||
          (phoneParam && messageToShow.includes(phoneParam)) ||
          (emailParam && messageToShow.includes(emailParam));

        if (!containsContact && contactDisplay) {
          messageToShow = `${messageToShow} ${contactDisplay}`;
        }
      }

      messageToShow = (messageToShow || "").trim();

      try {
        Toast.show({
          type: "customToast",
          text1: messageToShow,
          props: {
            showIcon: opts.showIcon ?? false,
            maxWidth: opts.maxWidth || "70%",
            icon: opts.icon,
          },
          visibilityTime: opts.visibilityTime ?? 2500,
        });
        setShowToast(true);
        setTimeout(
          () => setShowToast(false),
          (opts.visibilityTime ?? 2500) + 200
        );
      } catch (err) {
        console.warn("[OTP-HOOK] Toast.show failed:", err);
      }
    },
    [toastMessage, phoneParam, emailParam, isPhoneChannel]
  );

  // ---------- helper: ensure required contact exists ----------
  const _requiredContactPresent = useCallback(() => {
    if (isPhoneChannel) return !!phoneParam;
    return !!emailParam;
  }, [isPhoneChannel, phoneParam, emailParam]);

  // openModal helper (used by doSendOtp & resend)
  const openModal = useCallback((md) => {
    setModalData((prev) => ({ ...prev, ...md }));
    if (!md?.isExitPrompt) {
      setShouldGoBack(false);
      setPendingAction(null);
    }
    setShowModal(true);
  }, []);

  // ---------- DoSendOtp ----------
  const doSendOtp = useCallback(async () => {
    if (!_requiredContactPresent()) {
      const missing = isPhoneChannel ? "phone" : "email";
      console.warn("doSendOtp: missing contact param", {
        missing,
        phoneParam,
        emailParam,
      });
      return { success: false, message: `Missing ${missing}` };
    }

    if (isSendingRef.current) {
      console.warn("doSendOtp: already sending, skipping duplicate call");
      return { success: false, message: "Already sending" };
    }

    const contact = isPhoneChannel ? phoneParam : emailParam;
    isSendingRef.current = true;
    try {
      const result = isPhoneChannel
        ? await verifyPhoneAndSendOtp(contact, { devMode: __DEV__, mode })
        : await verifyEmailAndSendOtp(contact, { mode, devMode: __DEV__ });

      if (result?.success) {
        const expires =
          typeof result.expiresIn === "number" ? result.expiresIn : 60;
        setOtpSeconds(expires);

        setShouldStartCounter(false);
        setTimeout(() => setShouldStartCounter(true), 50);

        showOtpToast();

        setShowCountdownUI(true);

        const serverOtp =
          result?.devOtp ??
          result?.otp ??
          result?.code ??
          result?.otpCode ??
          (result?.data && result.data.otp) ??
          null;

        if (serverOtp) {
          setLastDevOtp(String(serverOtp));
        }

        return result;
      }

      // rate limiting
      if (
        result?.retryAfterSeconds ||
        (result?.message || "").toLowerCase().includes("maximum otp")
      ) {
        const retryAfter = result.retryAfterSeconds ?? 180;
        setOtpSeconds(retryAfter);
        setShouldStartCounter(false);
        setTimeout(() => setShouldStartCounter(true), 50);

        openModal({
          title: "Too many attempts",
          description:
            result.message ||
            "You have requested OTP too many times. Please try again later.",
          isSuccess: false,
          isExitPrompt: false,
          image: otpFailedImage,
        });

        return {
          success: false,
          message: result.message || "Rate limited",
          retryAfterSeconds: retryAfter,
        };
      }

      return result || { success: false, message: "No response" };
    } catch (err) {
      console.error("doSendOtp error:", err);
      return { success: false, message: err?.message || "Request failed" };
    } finally {
      isSendingRef.current = false;
    }
  }, [
    _requiredContactPresent,
    isPhoneChannel,
    phoneParam,
    emailParam,
    mode,
    showOtpToast,
  ]);

  // ---------- Resend ----------
  const handleResend = useCallback(async () => {
    if (loading || isSendingRef.current)
      return { success: false, message: "Busy" };

    showLoader();
    setShowToast(false);
    setShowCountdownUI(false);

    try {
      try {
        passRef?.current?.resetInputs?.();
      } catch (e) {}

      const result = await doSendOtp();

      const serverOtp =
        result?.devOtp ??
        result?.otp ??
        result?.code ??
        result?.otpCode ??
        (result?.data && result.data.otp) ??
        null;

      if (result?.success) {
        if (serverOtp) setLastDevOtp(String(serverOtp));
        showOtpToast();
        return { ...result, serverOtp };
      } else {
        if (!result.retryAfterSeconds) {
          setModalData({
            title: "Error!",
            description: result?.message || "Failed to resend OTP.",
            isSuccess: false,
            isExitPrompt: false,
            image: otpFailedImage,
          });
          setShowModal(true);
        }
        return { ...result, serverOtp };
      }
    } catch (error) {
      console.error("Resend OTP failed:", error);
      setModalData({
        title: "Error!",
        description: "Something went wrong while resending OTP.",
        isSuccess: false,
        isExitPrompt: false,
        image: otpFailedImage,
      });
      setShowModal(true);
      return {
        success: false,
        message: error?.message || "Request failed",
        serverOtp: null,
      };
    } finally {
      hideLoader();
    }
  }, [doSendOtp, loading, passRef, showOtpToast]);

  // ---------- Verify OTP ----------
  const handleOtpComplete = useCallback(
    async (enteredOtp) => {
      if (!_requiredContactPresent()) {
        const missing = isPhoneChannel ? "phone" : "email";
        setModalData({
          title: "Error!",
          description: `Identifier ${missing} is required to verify OTP.`,
          isSuccess: false,
          isExitPrompt: false,
          image: otpFailedImage,
        });
        setShowModal(true);
        return { success: false, message: `Missing ${missing}` };
      }

      showLoader();

      try {
        try {
          keypadRef?.current?.hide?.();
        } catch (e) {}

        let result = null;
        let identifier = null;
        let identifierType = null;

        if (isPhoneChannel) {
          const normalizedPhone = (phoneParam || "")
            .toString()
            .replace(/\D/g, "")
            .replace(/^0+/, "");

          identifier = normalizedPhone;
          identifierType = "phone";

          result = await verifyNumOtpCode(normalizedPhone, enteredOtp, {
            mode,
          });
        } else {
          identifier = emailParam;
          identifierType = "email";
          result = await verifyEmailOtpCode(emailParam, enteredOtp, { mode });
        }

        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

        if (result?.success) {
          // Ensure loader fully hides before opening modal
          await wait(200);
          try {
            hideLoader();
          } catch (e) {
            console.warn("hideLoader failed before showing success modal", e);
          }

          await wait(100);

          setModalData({
            title: "Success!",
            description: isPhoneChannel
              ? "Your phone number has been verified successfully"
              : "Your email has been verified successfully",
            isSuccess: true,
            isExitPrompt: false,
            image: otpSuccessImage,
          });

          setShowModal(true);

          // Keep the sheet visible briefly
          await wait(successVisibleMs);

          setShowModal(false);

          // Give the sheet time to fully animate out before navigating
          await wait(postCloseNavigateDelayMs);

          // If caller provided onVerified, call it (useful for custom flows)
          if (typeof onVerified === "function") {
            onVerified({ identifier, identifierType, result });
          } else {
            // Default navigation target
            navigation.navigate(onSuccessNavigateTo);
          }

          return { success: true, result };
        }

        // FAILURE path: ensure loader hides then show error modal
        await wait(200);
        try {
          hideLoader();
        } catch (e) {
          console.warn("hideLoader failed before showing failure modal", e);
        }
        await wait(100);

        setModalData({
          title: "Failed!",
          description: result?.message || "OTP verification failed",
          isSuccess: false,
          isExitPrompt: false,
          image: otpFailedImage,
        });
        setShowModal(true);

        return { success: false, result };
      } catch (err) {
        try {
          hideLoader();
        } catch (e) {}
        console.error("[OTP-HOOK] handleOtpComplete error:", err);

        setModalData({
          title: "Error!",
          description: "Something went wrong while verifying your OTP.",
          isSuccess: false,
          isExitPrompt: false,
          image: otpFailedImage,
        });
        setShowModal(true);

        return { success: false, message: err?.message || "Request failed" };
      }
    },
    [
      _requiredContactPresent,
      isPhoneChannel,
      phoneParam,
      emailParam,
      keypadRef,
      navigation,
      onSuccessNavigateTo,
      onVerified,
      mode,
    ]
  );

  // ---------- modal confirm / cancel ----------
  const handleModalConfirm = () => {
    setModalData((prev) => ({ ...prev, isExitPrompt: false }));
    setShowModal(false);
    setShouldGoBack(false);
    setPendingAction(null);

    // Re-show keypad for retry/stay
    if (!modalData.isSuccess && keypadRef?.current?.show) {
      setTimeout(() => {
        try {
          keypadRef.current.show();
        } catch (e) {
          console.warn("Failed to show keypad after Stay", e);
        }
      }, 300);
    }
  };

  const handleModalCancel = () => {
    setModalData((prev) => ({ ...prev, isExitPrompt: false }));
    setShowModal(false);
    setShouldGoBack(false);
    setPendingAction(null);

    if (modalData.isExitPrompt) {
      const target = [
        {
          name: "SplashScreen",
          params: { nextRoute: modalData.resetToRoute || "Tabs" },
        },
      ];

      if (navigationRef.isReady()) {
        resetRoot(target);
      } else {
        const unsubscribe = navigationRef.addListener("state", () => {
          if (navigationRef.isReady()) {
            resetRoot(target);
            unsubscribe();
          }
        });
        setTimeout(unsubscribe, 10000);
      }
      return;
    }

    if (pendingAction?.type === "GO_BACK") {
      navigation.goBack();
    } else if (pendingAction) {
      navigation.dispatch(pendingAction);
    }
  };

  // ---------- navigation prevent (exit prompt) ----------
  usePreventRemove(
    isFocused &&
      !modalData.isExitPrompt &&
      enablePreventRemove &&
      !disableFocusEffect,
    ({ data }) => {
      Keyboard.dismiss();
      setPendingAction(data.action);
      setShouldGoBack(true);
      try {
        keypadRef?.current?.hide?.();
      } catch (e) {}
      setModalData({
        title: "Exit now?",
        description: "Code may be delayed. Still want to leave?",
        isSuccess: false,
        isExitPrompt: true,
        image: exitImage,
        resetToRoute: "Tabs",
      });
      setShowModal(true);
    }
  );

  // ---------- focus/back-handler for exit prompt ----------
  useFocusEffect(
    useCallback(() => {
      if (disableFocusEffect) return;

      const onBackPress = () => {
        if (!enablePreventRemove) return false;

        if (showModal && modalData.isExitPrompt) return true;

        if (showModal) {
          setShowModal(false);
          setModalData((md) => ({ ...md, isExitPrompt: false }));
          return true;
        }

        Keyboard.dismiss();
        setPendingAction({ type: "GO_BACK" });
        setShouldGoBack(true);
        try {
          keypadRef?.current?.hide?.();
        } catch (e) {}
        setModalData({
          title: "Exit now?",
          description: "Code may be delayed. Still want to leave?",
          isSuccess: false,
          isExitPrompt: true,
          image: exitImage,
        });
        setShowModal(true);
        return true;
      };

      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );
      return () => sub.remove();
    }, [
      showModal,
      modalData.isExitPrompt,
      isFocused,
      exitImage,
      keypadRef,
      enablePreventRemove,
      disableFocusEffect,
    ])
  );

  // ---------- initial send on focus (only once) ----------
  useFocusEffect(
    useCallback(() => {
      if (disableFocusEffect) return;

      // ensure this runs only once per hook lifetime
      if (didInitial.current) return;
      didInitial.current = true;

      // guard required contact
      if (isPhoneChannel && !phoneParam) return;
      if (!isPhoneChannel && !emailParam) return;

      (async () => {
        showLoader();
        try {
          if (initialOtpSent) {
            if (typeof initialOtpExpires === "number")
              setOtpSeconds(initialOtpExpires);
            if (startCountdown)
              setTimeout(() => {
                setShouldStartCounter(true);
                setShowCountdownUI(true);
              }, 3000);
            showOtpToast();
          } else {
            const result = await doSendOtp();
            if (result?.success) {
              if (startCountdown)
                setTimeout(() => {
                  setShouldStartCounter(true);
                  setShowCountdownUI(true);
                }, 3000);
            } else {
              setShowToast(false);
            }
          }
        } catch (err) {
          console.error("[OTP-HOOK] initial send error:", err);
        } finally {
          hideLoader();
        }
      })();
    }, [
      phoneParam,
      emailParam,
      startCountdown,
      initialOtpSent,
      initialOtpExpires,
      mode,
      showOtpToast,
      doSendOtp,
      isPhoneChannel,
    ])
  );

  return {
    showToast,
    setShowToast,
    loading,
    setLoading,
    shouldStartCounter,
    showCountdownUI,
    showModal,
    setShowModal,
    modalData,
    setModalData,
    pendingAction,
    setPendingAction,
    handleResend,
    lastDevOtp,
    handleModalConfirm,
    handleModalCancel,
    shouldGoBack,
    setShouldGoBack,
    handleOtpComplete,
    otpSeconds,
  };
};

export default useUnifiedOtpHandler;
