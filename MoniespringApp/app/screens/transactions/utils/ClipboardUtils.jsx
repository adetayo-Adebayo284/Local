import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";

/**
 * Copies text to clipboard and shows a toast.
 * @param {string} text
 */

export const copyToClipboard = async (text) => {
  if (!text) return;
  await Clipboard.setStringAsync(text);
  Toast.show({
    type: "customToast",
    text1: "Copied to clipboard",
    visibilityTime: 1200,
  });
};
