import { useEffect } from "react";
import { Keyboard } from "react-native";

import {
  sanitizePhoneNumber,
  DetectServiceProvider,
} from "../../amountbox/utils/PhoneUtils";

// Auto-detect based on user profile
export const useProviderAutoDetect = (
  userProfile,
  hasUserEdited,
  setInputValue,
  serviceProviders,
  setSelectedProvider,
  onSelectProvider,
  setActiveId
) => {
  useEffect(() => {
    if (userProfile?.mobile && !hasUserEdited) {
      const cleanNum = sanitizePhoneNumber(userProfile.mobile);
      setInputValue(cleanNum);

      const matched = DetectServiceProvider(cleanNum, serviceProviders);
      if (matched) {
        setSelectedProvider(matched);
        setActiveId(matched.id);
        onSelectProvider?.(matched);
      }
    }
  }, [userProfile?.mobile]);
};

// Auto-detect based on mount value
export const useDetectOnInputMount = (
  inputValue,
  serviceProviders,
  setSelectedProvider,
  onSelectProvider,
  setActiveId
) => {
  useEffect(() => {
    if (!inputValue) return;
    const matched = DetectServiceProvider(inputValue, serviceProviders);
    if (matched) {
      setSelectedProvider(matched);
      setActiveId?.(matched.id);
      onSelectProvider?.(matched);
    }
  }, [inputValue, serviceProviders]);
};

export const handleInputChange = (
  text,
  setInputValue,
  setHasUserEdited,
  setShowRecentModal,
  serviceProviders,
  setSelectedProvider,
  setActiveId,
  onSelectProvider,
  recentList = [],
  setFilteredNumbers
) => {
  const digitsOnly = sanitizePhoneNumber(text);
  setInputValue(digitsOnly);
  setHasUserEdited(true);

  // Normalize for comparison
  const normalize = (str) => (str || "").replace(/\s+/g, "");

  // Filter recent matches
  const filtered = recentList.filter((item) =>
    normalize(item.number).includes(normalize(digitsOnly))
  );
  setFilteredNumbers?.(filtered);

  if (digitsOnly.length > 0 && filtered.length > 0) {
    setShowRecentModal(true);
  } else {
    setShowRecentModal(false);
  }

  // Detect service provider
  const matched = DetectServiceProvider(digitsOnly, serviceProviders);
  if (matched) {
    setSelectedProvider(matched);
    setActiveId(matched.id);
    onSelectProvider?.(matched);
    Keyboard.dismiss();
  }
};
