// import React, {
//   forwardRef,
//   useEffect,
//   useImperativeHandle,
//   useRef,
//   useState,
// } from "react";
// import {
//   Animated,
//   BackHandler,
//   Keyboard,
//   Platform,
//   View,
//   StyleSheet,
// } from "react-native";
// import Backdrop from "./components/Backdrop";
// import Sheet from "./components/Sheet";
// import useSheetPan from "./hooks/useSheetPan";
// import { useThemeColors } from "../../context/useThemeColors";

// const CustomBottomSheet = forwardRef(function CustomBottomSheet(
//   {
//     visible,
//     onClose,
//     children,
//     customRender,
//     sheetHeight = Math.round(
//       require("react-native").Dimensions.get("window").height * 0.6
//     ),
//     backdropOpacity = 0.5,
//     dragToClose = true,
//     dbg = false,
//     dbgPan = false,
//     dbgOut = false,
//     closeThreshold = 0.25,
//     closeVelocity = 1.2,

//     // ─────────────────────────────────────
//     // NEW INDEPENDENT ANIMATION PROPS
//     // ─────────────────────────────────────
//     animationDuration = 80, // kept only for backward compatibility
//     openDuration, // sheet open duration (defaults to animationDuration)
//     closeDuration, // sheet close duration (defaults to animationDuration)
//     backdropDuration = 180, // backdrop fade in/out (set to 0 for instant)
//     backdropDelay = 0, // optional delay for backdrop on open
//     // ─────────────────────────────────────

//     liftOnKeyboard = true,
//   },
//   ref
// ) {
//   // Resolve final durations (old single prop still works)
//   const finalOpenDuration = openDuration ?? animationDuration;
//   const finalCloseDuration = closeDuration ?? animationDuration;

//   const translateY = useRef(
//     new Animated.Value(visible ? 0 : sheetHeight)
//   ).current;

//   // NEW: Independent animated value for backdrop opacity
//   const backdropOpacityAnim = useRef(
//     new Animated.Value(visible ? 1 : 0)
//   ).current;

//   const [mounted, setMounted] = useState(visible);
//   const [dragEnabled, setDragEnabled] = useState(dragToClose);
//   const animatingRef = useRef(false);
//   const keyboardHeightRef = useRef(0);
//   const theme = useThemeColors();

//   useEffect(() => setDragEnabled(dragToClose), [dragToClose]);

//   // Keyboard handling (unchanged, but uses translateY only)
//   useEffect(() => {
//     if (!liftOnKeyboard) return;
//     const showEvent =
//       Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
//     const hideEvent =
//       Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

//     const onShow = (e) => {
//       const kbH = e.endCoordinates
//         ? e.endCoordinates.height
//         : (e.end && e.end.height) || 0;
//       keyboardHeightRef.current = kbH;
//       Animated.timing(translateY, {
//         toValue: Math.max(0, -kbH / 2),
//         duration: 20,
//         useNativeDriver: true,
//       }).start();
//     };

//     const onHide = () => {
//       keyboardHeightRef.current = 0;
//       Animated.timing(translateY, {
//         toValue: 0,
//         duration: 80,
//         useNativeDriver: true,
//       }).start();
//     };

//     const s1 = Keyboard.addListener(showEvent, onShow);
//     const s2 = Keyboard.addListener(hideEvent, onHide);
//     return () => {
//       s1.remove();
//       s2.remove();
//     };
//   }, [liftOnKeyboard, translateY]);

//   // Main visible → open/close
//   useEffect(() => {
//     if (visible) {
//       setMounted(true);
//       animatingRef.current = true;

//       Animated.parallel([
//         Animated.timing(translateY, {
//           toValue: 0,
//           duration: finalOpenDuration,
//           useNativeDriver: true,
//         }),
//         Animated.timing(backdropOpacityAnim, {
//           toValue: 1,
//           duration: backdropDuration,
//           delay: backdropDelay,
//           useNativeDriver: true,
//         }),
//       ]).start(() => (animatingRef.current = false));
//     } else if (mounted) {
//       animatingRef.current = true;

//       Animated.parallel([
//         Animated.timing(translateY, {
//           toValue: sheetHeight,
//           duration: finalCloseDuration,
//           useNativeDriver: true,
//         }),
//         Animated.timing(backdropOpacityAnim, {
//           toValue: 0,
//           duration: backdropDuration,
//           useNativeDriver: true,
//         }),
//       ]).start(() => {
//         animatingRef.current = false;
//         setMounted(false);
//         if (onClose) onClose(false);
//       });
//     }
//   }, [visible, mounted, sheetHeight]);

//   const handleCloseRequest = (from = "manual") => {
//     if (animatingRef.current) return;
//     if (from === "back" && dbg) return;
//     if (from === "backdrop" && dbgOut) return;

//     animatingRef.current = true;

//     Animated.parallel([
//       Animated.timing(translateY, {
//         toValue: sheetHeight,
//         duration: finalCloseDuration,
//         useNativeDriver: true,
//       }),
//       Animated.timing(backdropOpacityAnim, {
//         toValue: 0,
//         duration: backdropDuration,
//         useNativeDriver: true,
//       }),
//     ]).start(() => {
//       animatingRef.current = false;
//       setMounted(false);
//       if (onClose) onClose(true);
//     });
//   };

//   // Back button handling
//   useEffect(() => {
//     const onBackPress = () => {
//       if (mounted) {
//         handleCloseRequest("back");
//         return true;
//       }
//       return false;
//     };
//     const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress);
//     return () => sub.remove();
//   }, [mounted]);

//   // Pass independent values to pan hook (it only needs sheet duration for snap-back)
//   const { panHandlers } = useSheetPan({
//     translateY,
//     sheetHeight,
//     dragEnabled,
//     dbgPan,
//     closeThreshold,
//     closeVelocity,
//     animationDuration: finalCloseDuration, // snap-back on drag uses close speed
//     setMounted,
//     onClose,
//     animatingRef,
//   });

//   // Imperative handle (open/close via ref)
//   useImperativeHandle(ref, () => ({
//     open: () => {
//       if (animatingRef.current) return;
//       if (!mounted) setMounted(true);
//       animatingRef.current = true;

//       Animated.parallel([
//         Animated.timing(translateY, {
//           toValue: 0,
//           duration: finalOpenDuration,
//           useNativeDriver: true,
//         }),
//         Animated.timing(backdropOpacityAnim, {
//           toValue: 1,
//           duration: backdropDuration,
//           delay: backdropDelay,
//           useNativeDriver: true,
//         }),
//       ]).start(() => (animatingRef.current = false));
//     },
//     close: () => {
//       if (animatingRef.current) return;
//       animatingRef.current = true;

//       Animated.parallel([
//         Animated.timing(translateY, {
//           toValue: sheetHeight,
//           duration: finalCloseDuration,
//           useNativeDriver: true,
//         }),
//         Animated.timing(backdropOpacityAnim, {
//           toValue: 0,
//           duration: backdropDuration,
//           useNativeDriver: true,
//         }),
//       ]).start(() => {
//         animatingRef.current = false;
//         setMounted(false);
//         if (onClose) onClose(false);
//       });
//     },
//     isOpen: () => !!mounted,
//     setDragEnabled: (val) => setDragEnabled(Boolean(val)),
//   }));

//   if (!mounted) return null;

//   return (
//     <View style={styles.wrapper} pointerEvents="box-none">
//       <Backdrop
//         onPress={() => {
//           if (!dbgOut) handleCloseRequest("backdrop");
//         }}
//         opacity={backdropOpacityAnim.interpolate({
//           inputRange: [0, 1],
//           outputRange: [0, backdropOpacity],
//           extrapolate: "clamp",
//         })}
//       />
//       <Sheet
//         translateY={translateY}
//         sheetHeight={sheetHeight}
//         panHandlers={dragEnabled && !dbgPan ? panHandlers : {}}
//         theme={theme}
//       >
//         <View style={styles.content}>
//           {customRender ? customRender() : children}
//         </View>
//       </Sheet>
//     </View>
//   );
// });

// export default CustomBottomSheet;

// const styles = StyleSheet.create({
//   wrapper: {
//     ...StyleSheet.absoluteFillObject,
//     justifyContent: "flex-end",
//   },
//   content: {
//     flex: 1,
//     width: "100%",
//   },
// });

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Animated,
  BackHandler,
  Keyboard,
  Platform,
  View,
  StyleSheet,
  Alert,
} from "react-native";
import Backdrop from "./components/Backdrop";
import Sheet from "./components/Sheet";
import useSheetPan from "./hooks/useSheetPan";
import { useThemeColors } from "../../context/useThemeColors";

const CustomBottomSheet = forwardRef(function CustomBottomSheet(
  {
    visible,
    onClose,
    children,
    customRender,
    sheetHeight = Math.round(
      require("react-native").Dimensions.get("window").height * 0.6
    ),
    backdropOpacity = 0.5,
    dragToClose = true,
    dbg = false,
    dbgPan = false,
    dbgOut = false,
    closeThreshold = 0.25,
    closeVelocity = 1.2,

    // ─────────────────────────────────────
    // NEW INDEPENDENT ANIMATION PROPS
    // ─────────────────────────────────────
    animationDuration = 80, // kept only for backward compatibility
    openDuration, // sheet open duration (defaults to animationDuration)
    closeDuration, // sheet close duration (defaults to animationDuration)
    backdropDuration = 180, // backdrop fade in/out (set to 0 for instant)
    backdropDelay = 0, // optional delay for backdrop on open
    // ─────────────────────────────────────

    // NEW exit-guard props
    isExitPrompt = false, // when true, guard closes with confirmation/hook
    onBeforeClose, // optional async/sync hook: ({ from }) => boolean | Promise<boolean>

    liftOnKeyboard = true,
  },
  ref
) {
  // Resolve final durations (old single prop still works)
  const finalOpenDuration = openDuration ?? animationDuration;
  const finalCloseDuration = closeDuration ?? animationDuration;
  // Ensure backdrop close matches sheet close so both disappear together.
  // Keep backdrop open duration configurable (backdropDuration) but use
  // sheet close duration for the backdrop when closing to avoid a lag.
  const backdropOpenDuration = backdropDuration;
  const backdropCloseDuration = finalCloseDuration;

  const translateY = useRef(
    new Animated.Value(visible ? 0 : sheetHeight)
  ).current;

  // Independent animated value for backdrop opacity
  const backdropOpacityAnim = useRef(
    new Animated.Value(visible ? 1 : 0)
  ).current;

  const [mounted, setMounted] = useState(visible);
  const [dragEnabled, setDragEnabled] = useState(dragToClose);
  const animatingRef = useRef(false);
  const keyboardHeightRef = useRef(0);
  const theme = useThemeColors();

  useEffect(() => setDragEnabled(dragToClose), [dragToClose]);

  // Keyboard handling (unchanged, but uses translateY only)
  useEffect(() => {
    if (!liftOnKeyboard) return;
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const onShow = (e) => {
      const kbH = e.endCoordinates
        ? e.endCoordinates.height
        : (e.end && e.end.height) || 0;
      keyboardHeightRef.current = kbH;
      Animated.timing(translateY, {
        toValue: Math.max(0, -kbH / 2),
        duration: 20,
        useNativeDriver: true,
      }).start();
    };

    const onHide = () => {
      keyboardHeightRef.current = 0;
      Animated.timing(translateY, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }).start();
    };

    const s1 = Keyboard.addListener(showEvent, onShow);
    const s2 = Keyboard.addListener(hideEvent, onHide);
    return () => {
      s1.remove();
      s2.remove();
    };
  }, [liftOnKeyboard, translateY]);

  const runBeforeClose = async (from = "manual") => {
    // If not an exit prompt, allow close immediately
    if (!isExitPrompt) return true;

    // If consumer provided a hook, call it and respect false result
    if (typeof onBeforeClose === "function") {
      try {
        const res = await onBeforeClose({ from });
        return res !== false;
      } catch (err) {
        console.warn("onBeforeClose threw:", err);
        // be defensive: block close on hook error
        return false;
      }
    }

    return await new Promise((resolve) => {});
  };

  // Main visible → open/close
  useEffect(() => {
    if (visible) {
      setMounted(true);
      animatingRef.current = true;

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: finalOpenDuration,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacityAnim, {
          toValue: 1,
          duration: backdropDuration,
          delay: backdropDelay,
          useNativeDriver: true,
        }),
      ]).start(() => (animatingRef.current = false));
    } else if (mounted) {
      animatingRef.current = true;

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: sheetHeight,
          duration: finalCloseDuration,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacityAnim, {
          toValue: 0,
          duration: backdropCloseDuration,
          useNativeDriver: true,
        }),
      ]).start(() => {
        animatingRef.current = false;
        setMounted(false);
        // visible prop triggered close path — treat as programmatic (onClose false)
        if (onClose) onClose(false);
      });
    }
    // we intentionally depend on visible, mounted, sheetHeight, durations
  }, [visible, mounted, sheetHeight, finalOpenDuration, finalCloseDuration, backdropDuration, backdropDelay]);

  // handleCloseRequest: used by backdrop press and back button — guarded
  const handleCloseRequest = async (from = "manual") => {
    if (animatingRef.current) return;
    if (from === "back" && dbg) return;
    if (from === "backdrop" && dbgOut) return;

    // run the before-close guard
    const allowed = await runBeforeClose(from);
    if (!allowed) return;

    animatingRef.current = true;

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: sheetHeight,
        duration: finalCloseDuration,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacityAnim, {
        toValue: 0,
        duration: backdropCloseDuration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      animatingRef.current = false;
      setMounted(false);
      // handleCloseRequest triggers the "external/go-back" close behavior originally (onClose true)
      if (onClose) onClose(true);
    });
  };

  // Back button handling (guarded)
  useEffect(() => {
    const onBackPress = () => {
      if (mounted) {
        // call async guard but don't await here; handler must return true to consume event
        handleCloseRequest("back");
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => sub.remove();
  }, [mounted, isExitPrompt, dbg, dbgOut]);

  // Pass independent values to pan hook (it only needs sheet duration for snap-back)
  const { panHandlers } = useSheetPan({
    translateY,
    sheetHeight,
    dragEnabled,
    dbgPan,
    closeThreshold,
    closeVelocity,
    animationDuration: finalCloseDuration, // snap-back on drag uses close speed
    setMounted,
    onClose,
    animatingRef,
  });

  // Imperative handle (open/close via ref) — close() is guarded too
  useImperativeHandle(ref, () => ({
    open: () => {
      if (animatingRef.current) return;
      if (!mounted) setMounted(true);
      animatingRef.current = true;

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: finalOpenDuration,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacityAnim, {
          toValue: 1,
          duration: backdropOpenDuration,
          delay: backdropDelay,
          useNativeDriver: true,
        }),
      ]).start(() => (animatingRef.current = false));
    },
    close: async () => {
      if (animatingRef.current) return;

      // respect onBeforeClose guard for programmatic close as well
      const allowed = await runBeforeClose("manual");
      if (!allowed) return;

      animatingRef.current = true;

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: sheetHeight,
          duration: finalCloseDuration,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacityAnim, {
          toValue: 0,
          duration: backdropCloseDuration,
          useNativeDriver: true,
        }),
      ]).start(() => {
        animatingRef.current = false;
        setMounted(false);
        // programmatic close via imperative close used to call onClose(false)
        if (onClose) onClose(false);
      });
    },
    isOpen: () => !!mounted,
    setDragEnabled: (val) => setDragEnabled(Boolean(val)),
  }));

  if (!mounted) return null;

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <Backdrop
        onPress={() => {
          // backdrop press now uses guarded close
          handleCloseRequest("backdrop");
        }}
        opacity={backdropOpacityAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, backdropOpacity],
          extrapolate: "clamp",
        })}
      />
      <Sheet
        translateY={translateY}
        sheetHeight={sheetHeight}
        panHandlers={dragEnabled && !dbgPan ? panHandlers : {}}
        theme={theme}
      >
        <View style={styles.content}>
          {customRender ? customRender() : children}
        </View>
      </Sheet>
    </View>
  );
});

export default CustomBottomSheet;

const styles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
  },
  content: {
    flex: 1,
    width: "100%",
  },
});
