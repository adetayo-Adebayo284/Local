// hooks/signup/otpverify/useOtpVerificationHandler.js
import { useState, useEffect, useCallback } from "react";
import { BackHandler, Keyboard } from "react-native";
import {
  useNavigation,
  usePreventRemove,
  useFocusEffect,
  useIsFocused,
} from "@react-navigation/native";

export const useOtpVerificationHandler = ({
  startCountdown = true,
  exitImage,
  toastMessage,
}) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [showToast, setShowToast] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shouldStartCounter, setShouldStartCounter] = useState(false);
  const [showCountdownUI, setShowCountdownUI] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [shouldGoBack, setShouldGoBack] = useState(false);

  const [modalData, setModalData] = useState({
    title: "",
    description: "",
    isSuccess: false,
    isExitPrompt: false,
    image: null,
  });

  // initial toast + countdown
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
      setShowToast(true);

      if (startCountdown) {
        const startTimer = setTimeout(() => {
          setShouldStartCounter(true);
          setShowCountdownUI(true);
        }, 3000);
        return () => clearTimeout(startTimer);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [startCountdown]);

  const handleResend = () => {
    setLoading(true);
    setShowToast(false);
    setShouldStartCounter(false);
    setShowCountdownUI(false);

    setTimeout(() => {
      setLoading(false);
      setShowToast(true);
      setTimeout(() => {
        setShouldStartCounter(true);
        setShowCountdownUI(true);
      }, 3000);
    }, 2000);
  };

  const handleModalConfirm = () => {
    // Reset exit-prompt flag so next back gesture will re-arm the interceptor
    setModalData((md) => ({ ...md, isExitPrompt: false }));
    setShowModal(false);
  };

  const handleModalCancel = () => {
    // Reset exit-prompt flag before navigating away
    setModalData((md) => ({ ...md, isExitPrompt: false }));
    setShowModal(false);

    if (shouldGoBack) {
      setShouldGoBack(false);
      if (pendingAction?.type === "GO_BACK") {
        navigation.goBack();
      } else {
        navigation.dispatch(pendingAction);
      }
    }
  };

  // Intercept header swipe/back gesture
  usePreventRemove(isFocused && !modalData.isExitPrompt, ({ data }) => {
    Keyboard.dismiss();
    setPendingAction(data.action);
    setShouldGoBack(true);
    setModalData({
      title: "Exit now?",
      description: "Code may be delayed. Still want to leave?",
      isSuccess: false,
      isExitPrompt: true,
      image: exitImage,
    });
    setShowModal(true);
  });

  // Intercept hardware back button
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (showModal && modalData.isExitPrompt) return true;
        if (showModal) {
          // If modal visible but not exit-prompt, just hide it
          setShowModal(false);
          setModalData((md) => ({ ...md, isExitPrompt: false }));
          return true;
        }
        Keyboard.dismiss();
        setPendingAction({ type: "GO_BACK" });
        setShouldGoBack(true);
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
    }, [showModal, modalData.isExitPrompt, isFocused, exitImage])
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
    handleModalConfirm,
    handleModalCancel,
    shouldGoBack,
    setShouldGoBack,
  };
};
