import AsyncStorage from "@react-native-async-storage/async-storage";

const BIOMETRIC_MODAL_KEY = "Fingerprint login reminder";

export const saveBiometricModalDismissedTime = async () => {
  const now = Date.now().toString();
  try {
    await AsyncStorage.setItem(BIOMETRIC_MODAL_KEY, now);
  } catch (e) {
    console.log("Error saving biometric modal dismissed time:", e);
  }
};

export const shouldShowBiometricModal = async () => {
  try {
    const lastDismissed = await AsyncStorage.getItem(BIOMETRIC_MODAL_KEY);
    if (!lastDismissed) return true; // never dismissed before, show modal

    const diff = Date.now() - parseInt(lastDismissed, 10);
    const hours = diff / (1000 * 60 * 60);

    return hours >= 24; // show modal again if 24hrs passed
  } catch (e) {
    console.log("Error checking biometric modal dismissed time:", e);
    return true; // default to showing if error occurs
  }
};

export const clearBiometricModalDismissedTime = async () => {
  try {
    await AsyncStorage.removeItem(BIOMETRIC_MODAL_KEY);
  } catch (e) {
    console.log("Error clearing biometric modal dismissed time:", e);
  }
};
