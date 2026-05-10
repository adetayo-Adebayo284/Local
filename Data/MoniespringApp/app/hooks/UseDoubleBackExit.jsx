import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useRef, useCallback } from "react";
import Toast from "react-native-toast-message";

const UseDoubleBackExit = (onExit) => {
  const backPressCount = useRef(0);
  const timeoutRef = useRef(null);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (backPressCount.current === 0) {
          Toast.show({
            type: "customToast",
            text1: "Press back again to exit",
            visibilityTime: 1200,
            showIcon: true,
          });

          backPressCount.current += 1;

          timeoutRef.current = setTimeout(() => {
            backPressCount.current = 0;
          }, 1500);

          return true;
        } else {
          onExit?.();
          BackHandler.exitApp();
          return true;
        }
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => {
        subscription.remove();
        clearTimeout(timeoutRef.current);
      };
    }, [onExit])
  );
};

export default UseDoubleBackExit;
