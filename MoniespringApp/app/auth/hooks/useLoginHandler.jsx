// useLoginHandler.js
import { Keyboard } from "react-native";
import { useEffect, useState, useCallback } from "react";
import { useUser } from "../../context/user/usercontext/UserContext";
import { useNavigation } from "@react-navigation/native";
import { validateLoginInput } from "../utils/authUtil";
import AsyncStorage from "@react-native-async-storage/async-storage";

// keep last-key constant
const LAST_LOGIN_INPUT_KEY = "lastLoginInput";

const noteErr = require("../../../assets/animations/noteErr.json");

/**
 * Modified: accept `options = { onSuccess }`.
 * If `options.onSuccess` is a function, call it with the user doc
 * instead of performing default navigation.
 */
export const useLoginHandler = (initialInput = "", options = {}) => {
  const { onSuccess, mobileOnly = false } = options;
  const [emailOrPhone, setEmailOrPhone] = useState(initialInput || "");
  const [isNextEnabled, setIsNextEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState({ visible: false, message: "" });
  const [showModal, setShowModal] = useState(false);

  const [modalData, setModalData] = useState({
    title: "",
    description: "",
    isSuccess: false,
    descCode: null,
    image: null,
    isExitPrompt: false,
  });

  const { verifyUserLogin /*, setAvatar, setUser */ } = useUser();
  const navigation = useNavigation();

  // Note: initial value is provided via `initialInput` constructor.
  // We intentionally avoid reading AsyncStorage here — navigation-level
  // code (`StackNavigation`) now injects the prefill as `initialParams`.
  // This keeps the hook synchronous on mount and prevents flashes.

  useEffect(() => {
    setIsNextEnabled(emailOrPhone.trim().length >= 4);
  }, [emailOrPhone]);

  const handleNext = async () => {
    const rawInput = emailOrPhone.trim();

    // If mobileOnly mode is requested, reject any input that contains letters/@
    if (mobileOnly && /[a-zA-Z@]/.test(rawInput)) {
      setLoginError({ visible: true, message: "Enter mobile number only" });
      return;
    }

    let loginValue = rawInput;

    if (/^0\d{10}$/.test(loginValue)) {
      loginValue = loginValue.slice(1);
    }

    const validation = validateLoginInput(loginValue);
    if (!validation.valid) {
      setLoginError({ visible: true, message: validation.message });
      return;
    }

    Keyboard.dismiss();
    setLoginError({ visible: false, message: "" });
    setIsLoading(true);

    try {
      const user = await verifyUserLogin(loginValue);

      if (!user) {
        setModalData({
          title: "No User found",
          description:
            "We couldn’t find an account with that mobile number or email. Proceed to Sign up instead.",
          isSuccess: false,
          descCode: "NO_USER_FOUND",
          image: noteErr,
          isExitPrompt: false,
        });
        setShowModal(true);
        return;
      }

      if (typeof onSuccess === "function") {
        // persist last input in background — don't block onSuccess
        AsyncStorage.setItem(LAST_LOGIN_INPUT_KEY, rawInput).catch(() => {});
        onSuccess(user);
        return;
      }

      // ----------------- IMPORTANT CHANGE -----------------
      // DO NOT set global user/avatar here. Only navigate with a preview param.
      // persist last input in background — don't block navigation
      AsyncStorage.setItem(LAST_LOGIN_INPUT_KEY, rawInput).catch(() => {});
      navigation.navigate("PassEntry", { user, preview: true });
      return;
    } catch (err) {
      const isOffline =
        err?.message?.includes("Network request failed") ||
        err?.message === "Network request failed";
      const notFound =
        err?.message === "NO_USER_FOUND" ||
        err?.message?.includes("No user found with that email or phone number");

      const title = isOffline ? "Error" : notFound ? "No User found" : "Error";
      const description = isOffline
        ? "Please check your network connection and try again."
        : notFound
        ? "We couldn’t find an account with that mobile number or email. Proceed to Sign up instead."
        : err?.message || "Something went wrong. Please try again.";

      setModalData({
        title,
        description,
        isSuccess: false,
        descCode: notFound ? "NO_USER_FOUND" : isOffline ? "OFFLINE" : "OTHER",
        image: noteErr,
        isExitPrompt: false,
      });
      setShowModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToSignUp = useCallback(() => {
    setShowModal(false);

    const trimmed = emailOrPhone.trim();
    const isPhone = /^0\d{10}$/.test(trimmed) || /^\d{10}$/.test(trimmed);

    const navigateNow = () => {
      setTimeout(() => {
        navigation.replace("SignNum", {
          phonePrefill: isPhone ? trimmed : "",
        });
      }, 200);
    };

    // Check if keyboard is currently visible
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();

      setTimeout(navigateNow, 100);
    } else {
      // No keyboard → navigate immediately
      navigateNow();
    }
  }, [emailOrPhone, navigation]);

  const handleModalConfirm = useCallback(() => {
    // Confirm action: for NO_USER_FOUND we'll redirect to signup; otherwise just close
    const code = modalData?.descCode;
    setShowModal(false);
    if (code === "NO_USER_FOUND") {
      // route to signup flow
      handleNavigateToSignUp();
    }
  }, [modalData, handleNavigateToSignUp]);

  const handleModalCancel = useCallback(() => {
    setShowModal(false);
  }, []);

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
    setModalData((md) => ({ ...md, isExitPrompt: false }));
  }, []);

  return {
    // inputs & UI state
    emailOrPhone,
    setEmailOrPhone,
    isNextEnabled,
    isLoading,
    loginError,
    setLoginError,

    // modal API (hook owns the data)
    showModal,
    modalData,
    setModalData,
    setShowModal,
    handleModalConfirm,
    handleModalCancel,
    handleCloseModal,

    // actions
    handleNext,
    handleNavigateToSignUp,
  };
};

export default useLoginHandler;
