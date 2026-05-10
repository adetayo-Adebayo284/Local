// import React, { useEffect, useRef, useState } from "react";
// import { Text, Pressable, StyleSheet, View, AppState } from "react-native";
// import { Colors } from "../../constants/Colors";
// import ThemedText from "../themedui/ThemedText";
// import FontSizes from "../../constants/FontSize";

// const OtpCounter = ({
//   onResend,
//   initialSeconds = 60,
//   shouldStart,
//   showResendButton,
//   visible = true,
// }) => {
//   if (!visible) return null;

//   const [counter, setCounter] = useState(initialSeconds);
//   const [isActive, setIsActive] = useState(false);
//   const [appState, setAppState] = useState(AppState.currentState);
//   const startTimeRef = useRef(null);

//   useEffect(() => {
//     if (shouldStart) {
//       startTimeRef.current = Date.now();
//       setCounter(initialSeconds);
//     }
//   }, [shouldStart]);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       if (startTimeRef.current && shouldStart) {
//         const now = Date.now();
//         const elapsed = Math.floor((now - startTimeRef.current) / 1000);
//         const remaining = Math.max(initialSeconds - elapsed, 0);
//         setCounter(remaining);
//         if (remaining === 0) {
//           setIsActive(true);
//           clearInterval(interval);
//         }
//       }
//     }, 1000);

//     return () => clearInterval(interval);
//   }, [shouldStart]);

//   // Listen to app state changes
//   useEffect(() => {
//     const subscription = AppState.addEventListener("change", (nextAppState) => {
//       setAppState(nextAppState);
//     });

//     return () => subscription.remove();
//   }, []);

//   const handleResend = () => {
//     if (isActive) {
//       onResend();
//       startTimeRef.current = Date.now();
//       setCounter(initialSeconds);
//       setIsActive(false);
//     }
//   };

//   return (
//     <View style={styles.row}>
//       <ThemedText style={styles.text}>Didn’t receive the OTP?</ThemedText>

//       {showResendButton ? (
//         <Pressable onPress={handleResend} style={styles.resendButton}>
//           <Text style={styles.resendText}>Resend</Text>
//         </Pressable>
//       ) : counter > 0 ? (
//         <Text style={styles.counterText}> ({counter}s)</Text>
//       ) : (
//         <Pressable
//           onPress={handleResend}
//           disabled={!isActive}
//           style={[
//             styles.resendButton,
//             !isActive && styles.disabledResendButton,
//           ]}
//         >
//           <Text style={styles.resendText}>Resend</Text>
//         </Pressable>
//       )}
//     </View>
//   );
// };

// export default OtpCounter;
// const styles = StyleSheet.create({
//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 15,
//   },
//   text: {
//     fontSize: FontSizes.xs,
//     fontFamily: "Poppins-Regular",
//   },
//   counterText: {
//     fontSize: FontSizes.xs,
//     fontFamily: "Poppins-Bold",
//     color: Colors.primary,
//     marginLeft: 4,
//   },
//   resendButton: {
//     marginLeft: 8,
//     paddingVertical: 4,
//     paddingHorizontal: 10,
//     backgroundColor: Colors.primary,
//     borderRadius: 20,
//   },
//   disabledResendButton: {
//     backgroundColor: "#d88589",
//     opacity: 0.6,
//   },
//   resendText: {
//     color: "#fff",
//     fontSize: 14,
//   },
// });

import React, { useEffect, useRef, useState } from "react";
import { Text, Pressable, StyleSheet, View, AppState } from "react-native";
import { Colors } from "../../constants/Colors";
import ThemedText from "../themedui/ThemedText";
import FontSizes from "../../constants/FontSize";

const OtpCounter = ({
  onResend,
  initialSeconds = 60, // server-driven value passed from parent
  shouldStart,
  showResendButton,
  visible = true,
}) => {
  if (!visible) return null;

  const [counter, setCounter] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(false);
  const startTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const initialSecondsRef = useRef(initialSeconds);

  // keep a ref of latest initialSeconds to avoid stale closures
  useEffect(() => {
    initialSecondsRef.current = initialSeconds;
    // if counter is currently running, also update the visible counter proportionally
    // This helps when parent sends a fresh expiresIn (resend) while timer is running.
    if (shouldStart && startTimeRef.current) {
      // simply reset timer to new initialSeconds
      startTimeRef.current = Date.now();
      setCounter(initialSeconds);
      setIsActive(false);
    }
  }, [initialSeconds, shouldStart]);

  // start/reset when shouldStart toggles true
  useEffect(() => {
    if (shouldStart) {
      startTimeRef.current = Date.now();
      setCounter(initialSecondsRef.current);
      setIsActive(false);
    } else {
      // if stopped externally, clear interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [shouldStart]);

  // main ticking loop
  useEffect(() => {
    // clear any previous
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    intervalRef.current = setInterval(() => {
      if (!startTimeRef.current || !shouldStart) return;

      const now = Date.now();
      const elapsed = Math.floor((now - startTimeRef.current) / 1000);
      const remaining = Math.max(initialSecondsRef.current - elapsed, 0);
      setCounter(remaining);

      if (remaining <= 0) {
        setIsActive(true);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // we intentionally do not include initialSeconds in deps (we track it via ref)
  }, [shouldStart]);

  // AppState listener (optional; you already had it)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      // If app comes back to active, we don't need special handling because
      // the ticking uses Date.now() and startTimeRef to compute elapsed.
      // But you can use this hook to force a UI refresh if needed.
    });
    return () => subscription.remove();
  }, []);

  const handleResend = () => {
    if (isActive) {
      onResend?.();
      // reset UI immediately — parent should also update initialSeconds via server response
      startTimeRef.current = Date.now();
      setCounter(initialSecondsRef.current);
      setIsActive(false);
    }
  };

  return (
    <View style={styles.row}>
      <ThemedText style={styles.text}>Didn’t receive the OTP?</ThemedText>

      {showResendButton ? (
        <Pressable onPress={handleResend} style={styles.resendButton}>
          <Text style={styles.resendText}>Resend</Text>
        </Pressable>
      ) : counter > 0 ? (
        <Text style={styles.counterText}> ({counter}s)</Text>
      ) : (
        <Pressable
          onPress={handleResend}
          disabled={!isActive}
          style={[
            styles.resendButton,
            !isActive && styles.disabledResendButton,
          ]}
        >
          <Text style={styles.resendText}>Resend</Text>
        </Pressable>
      )}
    </View>
  );
};

export default OtpCounter;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
  },
  text: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  counterText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Bold",
    color: Colors.primary,
    marginLeft: 4,
  },
  resendButton: {
    marginLeft: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: Colors.primary,
    borderRadius: 20,
  },
  disabledResendButton: {
    backgroundColor: "#d88589",
    opacity: 0.6,
  },
  resendText: {
    color: "#fff",
    fontSize: 14,
  },
});
