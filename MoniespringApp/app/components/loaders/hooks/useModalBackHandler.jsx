import { useEffect } from "react";
import { BackHandler } from "react-native";

export default function useModalBackHandler({
  visible,
  preventBackGesture,
  onRequestClose,
}) {
  useEffect(() => {
    if (!visible) return;

    const backAction = () => {
      if (preventBackGesture) {
        return true; // block
      } else {
        onRequestClose?.();
        return true; // close
      }
    };

    const sub = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => sub.remove();
  }, [visible, preventBackGesture, onRequestClose]);
}
