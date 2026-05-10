import { useEffect, useRef } from "react";
import { Animated } from "react-native";
import { rowHeight } from "../styles/DataBundleStyle";

export const useAnimatedHeight = (dataLength, activeTab, columns = 3) => {
  const heightAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rows = Math.ceil(dataLength / columns);
    const newHeight = rows * rowHeight;

    Animated.timing(heightAnim, {
      toValue: newHeight,
      duration: 120,
      useNativeDriver: false,
    }).start();
  }, [activeTab, dataLength, columns]);

  return heightAnim;
};
