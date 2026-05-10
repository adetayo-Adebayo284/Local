import { useEffect } from "react";
import { Keyboard } from "react-native";
import { DetectServiceProvider } from "../../utils/DetectSerPro";

export const useProviderAutoDetect = (
  userProfile,
  hasUserEdited,
  setInputValue,
  serviceProviders,
  setSelectedProvider,
  onSelectProvider
) => {
  useEffect(() => {
    if (userProfile.mobile && !hasUserEdited) {
      const cleanNum = userProfile.mobile.replace(/[^\d]/g, "").slice(0, 11);
      setInputValue(cleanNum);

      const matched = DetectServiceProvider(cleanNum, serviceProviders);
      if (matched) {
        setSelectedProvider(matched);
        onSelectProvider?.(matched);
      }
    }
  }, [userProfile.mobile]);
};

export const useDetectOnInputMount = (
  inputValue,
  serviceProviders,
  setSelectedProvider,
  onSelectProvider
) => {
  useEffect(() => {
    const matched = DetectServiceProvider(inputValue, serviceProviders);
    if (matched) {
      setSelectedProvider(matched);
      onSelectProvider?.(matched);
    }
  }, []);
};

export const handleInputChange = (
  text,
  setInputValue,
  setHasUserEdited,
  setShowRecentModal,
  serviceProviders,
  setSelectedProvider,
  setActiveId,
  onSelectProvider
) => {
  const digitsOnly = text.replace(/[^\d]/g, "").slice(0, 11);
  setInputValue(digitsOnly);
  setHasUserEdited(true);

  if (digitsOnly.length === 0) {
    setShowRecentModal(true);
  } else {
    setShowRecentModal(false);
  }

  const matched = DetectServiceProvider(digitsOnly, serviceProviders);
  if (matched) {
    setSelectedProvider(matched);
    setActiveId(matched.id);
    onSelectProvider?.(matched);
    Keyboard.dismiss();
  }
};
