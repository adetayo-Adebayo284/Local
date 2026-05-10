import { useEffect, useState } from "react";
import { Keyboard } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useUser } from "../../context/user/usercontext/UserContext";
import {
  verifyPhoneAndSendOtp,
  verifyEmailAndSendOtp,
} from "../functions/verifyFuntion";
import { cleanAndFormatPhone } from "../../auth/utils/authUtil";

/**
 * useUnifiedHandler
 *
 * Flow:
 *  - showLoader() => navigation.navigate("LoaderScrn", ...)
 *  - perform API on this screen
 *  - on success: hideLoader() (only pops LoaderScrn) -> wait -> navigation.navigate("SignNumOtp", ...)
 *  - on failure: hideLoader() -> open modal on SignNum (or navigate back with modal params)
 *
 * This preserves SignNum in the stack so Back from SignNumOtp -> SignNum -> Tab (expected).
 */

const wait = (ms = 250) => new Promise((res) => setTimeout(res, ms));

export const useUnifiedHandler = ({ mode = "phone", onSuccess } = {}) => {
  const navigation = useNavigation();
  const route = useRoute();
  // NOTE: expect useUser to provide signupData and setSignupData
  const { signupData, setSignupData, checkEmailExists } = useUser();

  // Prefill values (same as before)
  const prefillPhoneRaw = route?.params?.phonePrefill || "";
  const prefillPhone = cleanAndFormatPhone(prefillPhoneRaw);
  const prefillEmail = (route?.params?.emailPrefill || "").toString().trim();

  // --- UI state ---
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [agree, setAgree] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalDescription, setModalDescription] = useState("");
  const [modalType, setModalType] = useState("");

  const [phone, setPhone] = useState(prefillPhone);
  const [email, setEmail] = useState(prefillEmail);

  // Show loader by navigating to LoaderScrn (push)
  const showLoader = (dbg = false, loaderParams = {}) => {
    navigation.navigate("LoaderScrn", { dbg, ...loaderParams });
  };

  // Hide loader — only pop if LoaderScrn is the top route
  const hideLoader = () => {
    try {
      const state = navigation.getState && navigation.getState();
      const routes = state?.routes || [];
      const top = routes.length ? routes[routes.length - 1] : null;
      const topName = top?.name;

      if (topName === "LoaderScrn") {
        if (navigation.canGoBack && navigation.canGoBack()) {
          navigation.goBack();
        }
      } else {
        // Loader is not on top — do nothing (safe)
      }
    } catch (e) {
      // Fallback: try to go back if possible, but swallow errors
      try {
        if (navigation.canGoBack && navigation.canGoBack()) navigation.goBack();
      } catch (err) {
        // ignore
      }
    }
  };

  // allow prefill from route params if present (helpful when navigating)
  const [referralCode, setReferralCode] = useState(
    route?.params?.referralCode || signupData?.referralCode || ""
  );
  const [referredBy, setReferredBy] = useState(
    route?.params?.referredBy || signupData?.referredBy || null
  );

  const handleAgreeToggle = () => setAgree((p) => !p);

  const navigateLogin = () => {
    // Clean the phone number
    const cleanDigits = (phone || "").replace(/\s/g, "").replace(/\D/g, "");
    const isValid = cleanDigits.length === 10 || cleanDigits.length === 11;
    const phoneToPass = isValid
      ? cleanDigits.startsWith("0")
        ? cleanDigits
        : "0" + cleanDigits
      : "";

    if (showModal) {
      setShowModal(false);
    }
    Keyboard.dismiss();
    setTimeout(() => {
      navigation.replace("Login", {
        phonePrefill: isValid ? phoneToPass : "",
      });
    }, 120);
  };

  const handleNext = async () => {
    Keyboard.dismiss();
    setError("");

    /* PHONE FLOW → Keep full-screen LoaderScrn */
    if (mode === "phone") {
      if (!agree) {
        setModalType("terms");
        setModalDescription("Please read and agree to terms and conditions.");
        setShowModal(true);
        return;
      }

      const plainPhone = (phone || "").replace(/\s/g, "");
      const digitsOnly = plainPhone.replace(/\D/g, "");

      if (!(digitsOnly.length === 11 || digitsOnly.length === 10)) {
        setError(
          "Please enter a valid Nigerian phone number (10 or 11 digits)."
        );
        return;
      }

      if (!/^0?[7-9][0-1][0-9]{8}$/.test(digitsOnly)) {
        setError("Please enter a valid mobile phone number.");
        return;
      }

      const normalizedPhone =
        digitsOnly.length === 11 && digitsOnly.startsWith("0")
          ? digitsOnly.slice(1)
          : digitsOnly;

      // Full-screen loader via navigation
      showLoader(true, { action: "verifyPhone", phone: normalizedPhone });

      try {
        const result = await verifyPhoneAndSendOtp(normalizedPhone, {
          mode: "register",
          devMode: __DEV__,
        });

        hideLoader();
        await wait(200);

        if (!result || !result.success) {
          if (result?.exists) {
            setModalType("registered");
            setModalDescription("This mobile number is already registered.");
          } else {
            setModalType("error");
            setModalDescription(
              result?.message ||
                "Something went wrong while verifying phone number."
            );
          }
          setShowModal(true);
          return;
        }

        if (typeof setSignupData === "function") {
          setSignupData((prev) => ({
            ...(prev || {}),
            phone: normalizedPhone,
          }));
        }

        navigation.navigate("SignNumOtp", {
          phone: normalizedPhone,
          devOtp: result.devOtp || null,
          otpSent: result.otpSent ?? true,
          otpExpires: result.expiresIn || undefined,
        });
      } catch (err) {
        try {
          hideLoader();
          await wait(250);
        } catch (e) {}
        setModalType("error");
        setModalDescription(
          "Something went wrong while verifying phone number."
        );
        setShowModal(true);
      }

      return;
    }

    /* EMAIL FLOW → Use ONLY inner button loading (no full-screen loader) */
    /* EMAIL FLOW */
    if (mode === "email" || mode === "changeEmail") {
      const trimmed = (email || "").toString().trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!trimmed || !emailRegex.test(trimmed)) {
        setError("Please enter a valid email address.");
        return;
      }

      // Client-side email existence check
      if (typeof checkEmailExists === "function") {
        try {
          const existsRaw = await checkEmailExists(trimmed);

          let exists = false;
          if (typeof existsRaw === "boolean") {
            exists = existsRaw;
          } else if (existsRaw && typeof existsRaw === "object") {
            exists =
              !!existsRaw.exists ||
              !!existsRaw.isTaken ||
              !!existsRaw.taken ||
              !!existsRaw.data?.exists ||
              !!existsRaw.data?.isTaken;
          } else {
            exists = Boolean(existsRaw);
          }

          if (exists) {
            setError("This email is already in use in an existing account.");
            return;
          }
        } catch (checkErr) {
          setError("Unable to verify email availability. Please try again.");
          return;
        }
      }

      // Inner loading only — no navigation to LoaderScrn
      setLoading(true);

      try {
        // const result = await verifyEmailAndSendOtp(trimmed, {
        //   mode: "register",
        //   devMode: __DEV__,
        // });

        const result = await verifyEmailAndSendOtp(trimmed, {
          mode: mode, // use the hook's mode param
          devMode: __DEV__,
        });

        setLoading(false);
        await wait(200);

        if (!result || !result.success) {
          if (result?.exists || /exist/i.test(result?.message || "")) {
            setError("This email is already in use in an existing account.");
          } else {
            setError(result?.message || "Failed to send OTP to email.");
          }
          return;
        }

        // // Save email to context
        // if (typeof setSignupData === "function") {
        //   setSignupData((prev) => ({
        //     ...(prev || {}),
        //     email: trimmed,
        //   }));
        // }

        // // Navigate to OTP verification
        // navigation.navigate("SignEmVerify", {
        //   email: trimmed,
        //   devOtp: result.devOtp || null,
        //   otpSent: result.otpSent ?? true,
        //   otpExpires: result.expiresIn || undefined,
        // });

        // Save email to context
        if (typeof setSignupData === "function") {
          setSignupData((prev) => ({
            ...(prev || {}),
            email: trimmed,
          }));
        }

        // If caller supplied onSuccess, call it so caller can control
        // navigation/params (useful for changeEmail flow).
        if (typeof onSuccess === "function") {
          try {
            await onSuccess({ email: trimmed, result });
            // caller handled navigation -> stop default navigation
            return;
          } catch (e) {
            // if the caller's handler throws, fallback to default behavior
            console.warn(
              "useUnifiedHandler onSuccess handler failed, falling back",
              e
            );
          }
        }

        // Default navigation to OTP verification (backwards compatible)
        navigation.navigate("SignEmVerify", {
          email: trimmed,
          devOtp: result.devOtp || null,
          otpSent: result.otpSent ?? true,
          otpExpires: result.expiresIn || undefined,
        });
      } catch (err) {
        setLoading(false);
        console.error("Email OTP error:", err);
        setError(err?.message || "Something went wrong while sending OTP.");
      }

      return;
    }
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setModalDescription("");
    setModalType("");
  };

  // Keep previous phone UX: dismiss keyboard when phone length hits 11
  useEffect(() => {
    if (mode === "phone") {
      const digits = (phone || "").replace(/\D/g, "");
      if (digits.length === 11) {
        Keyboard.dismiss();
      }
    }
  }, [phone, mode]);

  // Clear email error when user edits/clears email
  useEffect(() => {
    if (mode === "email" && !email && error) {
      setError("");
    }
  }, [email, error, mode]);

  // Keep referral state in sync with signupData
  useEffect(() => {
    if (signupData) {
      if (signupData.referralCode && signupData.referralCode !== referralCode) {
        setReferralCode(signupData.referralCode);
      }
      if (signupData.referredBy && signupData.referredBy !== referredBy) {
        setReferredBy(signupData.referredBy);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signupData]);

  return {
    loading,
    error,
    setError,
    handleNext,
    phone,
    setPhone,
    email,
    setEmail,
    agree,
    setAgree,
    handleAgreeToggle,
    showModal,
    modalDescription,
    modalType,
    handleCloseModal,
    navigateLogin,
    referralCode,
    setReferralCode,
    referredBy,
    setReferredBy,
    signupData,
    setSignupData,
    showLoader,
    hideLoader,
  };
};

export default useUnifiedHandler;
