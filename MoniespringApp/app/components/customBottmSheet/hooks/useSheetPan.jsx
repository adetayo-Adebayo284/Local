import { PanResponder, Animated } from "react-native";
import { useRef } from "react";

export default function useSheetPan({
  translateY,
  sheetHeight,
  dragEnabled,
  dbgPan,
  closeThreshold,
  closeVelocity,
  animationDuration,
  setMounted,
  onClose,
  animatingRef,
}) {
  const innerScrollOffset = useRef(0);

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      if (dbgPan || !dragEnabled) return false;
      const { dx, dy } = gestureState;
      const isVertical = Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 4;
      if (!isVertical) return false;
      if (innerScrollOffset.current > 0 && dy < 0) return false;
      return true;
    },
    onPanResponderGrant: () => {
      try {
        translateY.setOffset(translateY.__getValue());
      } catch {
        translateY.setOffset(0);
      }
      translateY.setValue(0);
    },
    onPanResponderMove: (_, gestureState) => {
      const dy = gestureState.dy;
      translateY.setValue(dy >= 0 ? dy : 0);
    },
    onPanResponderRelease: (_, gestureState) => {
      translateY.flattenOffset();
      const { dy, vy } = gestureState;
      const shouldClose =
        dy > sheetHeight * closeThreshold || vy > closeVelocity;
      if (!dbgPan && dragEnabled && shouldClose) {
        animatingRef.current = true;
        Animated.timing(translateY, {
          toValue: sheetHeight,
          duration: Math.max(150, animationDuration),
          useNativeDriver: true,
        }).start(() => {
          animatingRef.current = false;
          setMounted(false);
          if (onClose) onClose(true);
        });
      } else {
        Animated.timing(translateY, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }).start();
      }
    },
    onPanResponderTerminate: () => {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    },
  });

  return {
    panHandlers: panResponder.panHandlers,
    onInnerScroll: (y) => (innerScrollOffset.current = y || 0),
  };
}
