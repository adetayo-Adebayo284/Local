import { useEffect, useRef, useCallback } from "react";
import { AppState, Keyboard, Pressable } from "react-native";
import { FormatDisplay } from "../../../auth/utils/authUtil";

/**
 * Focuses ref after small timeout when autoFocus true.
 */
export function useAutoFocus(ref, autoFocus) {
  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => ref?.current?.focus?.(), 250);
    return () => clearTimeout(t);
  }, [ref, autoFocus]);
}

/**
 * Blurs input and toggles focus state when keyboard hides.
 */
export function useKeyboardBlur(ref, setIsFocused) {
  useEffect(() => {
    const sub = Keyboard.addListener("keyboardDidHide", () => {
      ref?.current?.blur?.();
      setIsFocused(false);
    });
    return () => sub.remove();
  }, [ref, setIsFocused]);
}

/**
 * Dismisses keyboard and clears active flag when app goes background/inactive.
 */
export function useAppStateBlur(setIsActive) {
  const appState = useRef(AppState.currentState);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        Keyboard.dismiss();
        setIsActive(false);
      }
      appState.current = nextAppState;
    });
    return () => sub.remove();
  }, [setIsActive]);
}

/**
 * Returns a handleTextChange function that applies your formatting rules.
 * Usage: const handleTextChange = useInputFormatter(onChangeText, { keyboardType, formatAsPhone })
 */
export function useInputFormatter(
  onChangeText,
  { keyboardType, formatAsPhone, allowAllCharacters } = {}
) {
  return useCallback(
    (text) => {
      if (allowAllCharacters) {
        onChangeText(text);
        return;
      }

      if (keyboardType === "numeric" || keyboardType === "number-pad") {
        onChangeText(text.replace(/[^0-9]/g, ""));
      } else if (formatAsPhone) {
        onChangeText(FormatDisplay(text));
      } else if (keyboardType === "default") {
        onChangeText(text.replace(/[^a-zA-Z0-9@]/g, ""));
      } else {
        onChangeText(text);
      }
    },
    [onChangeText, keyboardType, formatAsPhone, allowAllCharacters]
  );
}
