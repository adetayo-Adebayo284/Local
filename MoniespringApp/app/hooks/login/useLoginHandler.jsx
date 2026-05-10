import { Keyboard } from "react-native";
import { useEffect, useState } from "react";
import { useUser } from "../../context/UserContext";
import { useNavigation } from "@react-navigation/native";
import { validateLoginInput } from "../../utils/login/validateLoginInput";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LAST_LOGIN_INPUT_KEY = "lastLoginInput";

const getAvatarFromGender = (gender) => {
  const g = gender?.toLowerCase();
  if (g === "male") return require("../../../assets/images/avatard/male.png");
  if (g === "female")
    return require("../../../assets/images/avatard/female.png");
  return require("../../../assets/images/avatard/default.png");
};

export const useLoginHandler = (initialInput = "") => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [isNextEnabled, setIsNextEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState({ visible: false, message: "" });
  const [modal, setModal] = useState({ visible: false, desc: "" });

  const { verifyUserLogin, setAvatar } = useUser();
  const navigation = useNavigation();

  useEffect(() => {
    if (initialInput) {
      setEmailOrPhone(initialInput);
      return;
    }

    const loadInput = async () => {
      try {
        const saved = await AsyncStorage.getItem(LAST_LOGIN_INPUT_KEY);
        if (saved) setEmailOrPhone(saved);
      } catch (err) {
        console.warn("Failed to load login input", err);
      }
    };
    loadInput();
  }, [initialInput]);

  useEffect(() => {
    setIsNextEnabled(emailOrPhone.trim().length >= 4);
  }, [emailOrPhone]);

  const handleNext = async () => {
    const rawInput = emailOrPhone.trim();
    let loginValue = rawInput;

    // Strip leading 0 on Nigerian phone numbers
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
      /*  Find the user */
      const user = await verifyUserLogin(loginValue);

      /*  Pick avatar immediately so PassEntry can render it */
      setAvatar(getAvatarFromGender(user.gender));

      /*  Cache last input & navigate */
      await AsyncStorage.setItem(LAST_LOGIN_INPUT_KEY, rawInput);
      navigation.navigate("PassEntry", { user });
    } catch (err) {
      const isOffline = err?.message?.includes("Network request failed");
      const notFound = err?.message?.includes("No user found");

      setModal({
        visible: true,
        desc: isOffline
          ? "You're offline. Please check your internet connection and try again."
          : notFound
          ? "No account found. Please check your details or sign up if you’re not registered yet."
          : err.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToSignUp = () => {
    setModal({ ...modal, visible: false });

    const trimmed = emailOrPhone.trim();
    const isPhone = /^0\d{10}$/.test(trimmed) || /^\d{10}$/.test(trimmed);

    setTimeout(() => {
      navigation.replace("SignNum", {
        phonePrefill: isPhone ? trimmed : "",
      });
    }, 100);
  };

  const handleCloseModal = () => {
    setModal({ ...modal, visible: false });
  };

  return {
    emailOrPhone,
    setEmailOrPhone,
    isNextEnabled,
    isLoading,
    loginError,
    modal,
    handleNext,
    handleNavigateToSignUp,
    handleCloseModal,
    setLoginError,
  };
};
