import { useEffect } from "react";
import { BackHandler } from "react-native";

export default function useBackHandler(handlers = []) {
  useEffect(() => {
    const backAction = () => {
      for (const { condition, handler } of handlers) {
        const shouldHandle =
          typeof condition === "function" ? condition() : condition;
        if (shouldHandle) {
          handler();
          return true;
        }
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [handlers]);
}
