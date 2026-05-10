import { useEffect } from "react";
import { AppState, Keyboard } from "react-native";

export default function useAppBackgroundEffect(onBackground = () => {}) {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "background") {
        onBackground();
        Keyboard.dismiss();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [onBackground]);
}
