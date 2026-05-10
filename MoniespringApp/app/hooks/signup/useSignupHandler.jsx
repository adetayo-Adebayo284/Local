import { useEffect, useState } from "react";
import { Keyboard } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useUser } from "../../context/UserContext";

import { cleanAndFormatPhone } from "../../utils/signup/PhoneUtils";

export const useSignupHandler = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { signupData, setSignupData, checkPhoneExists } = useUser();

  const prefillPhoneRaw = route?.params?.phonePrefill || "";
  const prefillPhone = cleanAndFormatPhone(prefillPhoneRaw);

  const [phone, setPhone] = useState(prefillPhone);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalDescription, setModalDescription] = useState("");
  const [agree, setAgree] = useState(false);
  const [modalType, setModalType] = useState("");

  const handleAgreeToggle = () => setAgree((prev) => !prev);

  const handleNext = async () => {
    Keyboard.dismiss();

    if (!agree) {
      setModalType("terms");
      setModalDescription("Please read and agree to terms and conditions.");
      setShowModal(true);
      return;
    }

    const plainPhone = phone.replace(/\s/g, "");
    const digitsOnly = plainPhone.replace(/\D/g, "");

    if (!(digitsOnly.length === 11 || digitsOnly.length === 10)) {
      setError("Please enter a valid Nigerian phone number (10 or 11 digits).");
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

    setError("");
    setLoading(true);

    try {
      const exists = await checkPhoneExists(normalizedPhone);
      if (exists) {
        setModalType("registered");
        setModalDescription("This mobile number is already registered.");
        setShowModal(true);
        return;
      }

      setSignupData((prev) => ({ ...prev, phone: normalizedPhone }));
      /*  navigation.navigate("SignEm"); */
      navigation.navigate("SignNumOtp", {
        phone: normalizedPhone,
      });
      /*  navigation.navigate("SignNumOtp", {
        phone: normalizedPhone,
      }); */
    } catch {
      setError("An error occurred while checking the number.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalDescription("");
    setModalType("");
  };

  const navigateLogin = () => {
    const plainPhone = phone.replace(/\s/g, "");
    const digitsOnly = plainPhone.replace(/\D/g, "");
    const validPhone = digitsOnly.length === 11 || digitsOnly.length === 10;
    const phoneToPass =
      validPhone && digitsOnly.startsWith("0") ? digitsOnly : "0" + digitsOnly;

    if (showModal) {
      setShowModal(false);
      setTimeout(() => {
        navigation.replace("Login", {
          phonePrefill: validPhone ? phoneToPass : "",
        });
      }, 300);
    } else {
      navigation.replace("Login", {
        phonePrefill: validPhone ? phoneToPass : "",
      });
    }
  };

  useEffect(() => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 11) {
      Keyboard.dismiss();
    }
  }, [phone]);

  return {
    phone,
    setPhone,
    error,
    loading,
    agree,
    showModal,
    modalDescription,
    modalType,
    handleAgreeToggle,
    handleNext,
    handleCloseModal,
    navigateLogin,
    setError,
  };
};
