// src/hooks/usePasscodeInputHandler.js
import { useState, useEffect, useRef, useCallback } from "react";
import { Animated } from "react-native";
import * as Haptics from "expo-haptics";

/**
 * usePasscodeInputHandler - robust timeout & handler refs
 */
export default function usePasscodeInputHandler({
  codeLength = 6,
  onValidate,
  onSuccess,
  onError,
  clearDelay = 1200,
  successDelay = 180,
} = {}) {
  const [pinCode, setPinCode] = useState([]);
  const animationsRef = useRef(
    Array.from({ length: codeLength }, () => new Animated.Value(1))
  );

  const handledSuccessRef = useRef(false);
  const handledFailureRef = useRef(false);

  // timeout refs
  const successTimeoutRef = useRef(null);
  const failureTimeoutRef = useRef(null);

  // keep latest validator/handlers in refs so effect deps don't churn
  const defaultValidator = useCallback(
    (pinStr) => {
      if (!/^\d+$/.test(pinStr)) return false;
      if (pinStr.length !== codeLength) return false;
      if (/^(.)\1+$/.test(pinStr)) return false;
      const nums = pinStr.split("").map(Number);
      let asc = true;
      let desc = true;
      for (let i = 1; i < nums.length; i++) {
        if (nums[i] !== nums[i - 1] + 1) asc = false;
        if (nums[i] !== nums[i - 1] - 1) desc = false;
      }
      if (asc || desc) return false;
      const blocked = new Set(["0000", "1234", "1111", "4321"]);
      if (blocked.has(pinStr)) return false;
      return true;
    },
    [codeLength]
  );

  const validatorRef = useRef(onValidate || defaultValidator);
  useEffect(() => {
    validatorRef.current = onValidate || defaultValidator;
  }, [onValidate, defaultValidator]);

  const onSuccessRef = useRef(onSuccess);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (animationsRef.current.length !== codeLength) {
      animationsRef.current = Array.from(
        { length: codeLength },
        () => new Animated.Value(1)
      );
    }
  }, [codeLength]);

  // reset guards whenever user changes pin length (new attempt)
  useEffect(() => {
    handledFailureRef.current = false;
    handledSuccessRef.current = false;

    // also clear any leftover failure timeout when user starts typing
    if (failureTimeoutRef.current) {
      clearTimeout(failureTimeoutRef.current);
      failureTimeoutRef.current = null;
    }
    // but do NOT clear successTimeoutRef here (success flow uses it)
  }, [pinCode.length]);

  const animateDot = useCallback((index) => {
    const animations = animationsRef.current;
    if (index == null || index < 0 || index >= animations.length) return;
    Animated.sequence([
      Animated.timing(animations[index], {
        toValue: 1.6,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(animations[index], {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onNumberPress = useCallback(
    async (number) => {
      if (pinCode.length >= codeLength) return;
      const newCode = [...pinCode, number];
      handledSuccessRef.current = false;
      handledFailureRef.current = false;

      if (newCode.length < codeLength) {
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (_) {}
      }

      setPinCode(newCode);
      animateDot(newCode.length - 1);
    },
    [pinCode, codeLength, animateDot]
  );

  const onBackspace = useCallback(async () => {
    if (pinCode.length === 0) return;
    handledSuccessRef.current = false;
    handledFailureRef.current = false;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (_) {}
    const removeIndex = pinCode.length - 1;
    if (removeIndex >= 0 && animationsRef.current[removeIndex]) {
      animationsRef.current[removeIndex].setValue(1);
    }
    setPinCode((prev) => prev.slice(0, -1));
  }, [pinCode]);

  // main validation effect (depends only on pinCode and delays)
  useEffect(() => {
    // clear any previous timers first
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = null;
    }
    if (failureTimeoutRef.current) {
      clearTimeout(failureTimeoutRef.current);
      failureTimeoutRef.current = null;
    }

    if (pinCode.length !== codeLength) return;
    if (handledSuccessRef.current) return;

    const entered = pinCode.join("");

    (async () => {
      try {
        const rawResult = await Promise.resolve(validatorRef.current(entered));

        let isValid = false;
        let message = undefined;
        if (rawResult && typeof rawResult === "object") {
          isValid = Boolean(rawResult.valid);
          message = rawResult.message;
        } else {
          isValid = Boolean(rawResult);
        }

        if (isValid) {
          handledSuccessRef.current = true;
          handledFailureRef.current = false;

          // schedule success action
          successTimeoutRef.current = setTimeout(() => {
            successTimeoutRef.current = null;
            onSuccessRef.current?.(entered);
          }, successDelay);
        } else {
          if (!handledFailureRef.current) {
            handledFailureRef.current = true;

            try {
              await Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Error
              );
            } catch (_) {}

            // call latest onError
            onErrorRef.current?.(entered, message);

            // schedule clear after clearDelay (PIN remains visible while message shows)
            failureTimeoutRef.current = setTimeout(() => {
              failureTimeoutRef.current = null;
              // clear PIN (no need to check cancelled flag — timeout cleared on cleanup)
              setPinCode([]);
            }, clearDelay);
          }
        }
      } catch (err) {
        if (!handledFailureRef.current) {
          handledFailureRef.current = true;
          try {
            await Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Error
            );
          } catch (_) {}
          onErrorRef.current?.(entered, "An error occurred validating the PIN");

          failureTimeoutRef.current = setTimeout(() => {
            failureTimeoutRef.current = null;
            setPinCode([]);
          }, clearDelay);
        }
      }
    })();

    // cleanup for this effect: clear timers so scheduled callbacks don't run after unmount/dep change
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
      if (failureTimeoutRef.current) {
        clearTimeout(failureTimeoutRef.current);
        failureTimeoutRef.current = null;
      }
    };
  }, [pinCode, codeLength, clearDelay, successDelay]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
        successTimeoutRef.current = null;
      }
      if (failureTimeoutRef.current) {
        clearTimeout(failureTimeoutRef.current);
        failureTimeoutRef.current = null;
      }
    };
  }, []);

  return {
    pinCode,
    onNumberPress,
    onBackspace,
    animations: animationsRef.current,
    animateDot,
    setPinCode,
  };
}
