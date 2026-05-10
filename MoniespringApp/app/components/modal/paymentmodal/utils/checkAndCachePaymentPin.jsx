import * as SecureStore from "expo-secure-store";
import { verifyPayPin } from "../../paymentpin/utils/VerifyPayPins";

const makeKey = (userDocId) => `hasPaymentPin_${userDocId}`;

const looksLikeNoPin = (s = "") => {
  if (!s) return false;
  const lower = s.toLowerCase();
  return (
    lower.includes("no pin") ||
    lower.includes("no pin set") ||
    lower.includes("no pin set for this user") ||
    lower.includes("please set one first")
  );
};

const looksLikeInvalidPin = (s = "") => {
  if (!s) return false;
  const lower = s.toLowerCase();
  return lower.includes("invalid pin") || lower.includes("wrong pin");
};

export const checkAndCachePaymentPin = async (
  userDocId,
  { forceServer = false } = {}
) => {
  if (!userDocId) {
    console.warn("[checkAndCachePaymentPin] missing userDocId");
    return false;
  }

  const key = makeKey(userDocId);

  try {
    if (!forceServer) {
      const cached = await SecureStore.getItemAsync(key);
      if (cached === "true") return true;
      if (cached === "false") return false;
    } else {
    }

    // Request server to check existence explicitly
    const response = await verifyPayPin({
      userDocId,
      mode: "check",
    });

    // 1) Prefer explicit boolean if server returns it
    if (
      response &&
      response.data &&
      Object.prototype.hasOwnProperty.call(response.data, "hasPin")
    ) {
      const hasPin = !!response.data.hasPin;
      try {
        await SecureStore.setItemAsync(key, hasPin ? "true" : "false");
      } catch (wErr) {
        console.warn("[checkAndCachePaymentPin] setItemAsync failed:", wErr);
      }
      return hasPin;
    }

    // 2) If explicit flag absent, try to interpret `data.success` + `data.error` safely
    const data = response?.data || {};
    const rawError = (data?.error && String(data.error)) || "";
    const rawErrorLower = rawError.toLowerCase();

    // If server returned data.success === true, assume hasPin = true
    if (typeof data.success === "boolean" && data.success === true) {
      try {
        await SecureStore.setItemAsync(key, "true");
      } catch (wErr) {
        console.warn("[checkAndCachePaymentPin] setItemAsync failed:", wErr);
      }
      return true;
    }

    // If server explicitly says no pin in error text
    if (looksLikeNoPin(rawErrorLower)) {
      try {
        await SecureStore.setItemAsync(key, "false");
      } catch (wErr) {
        console.warn("[checkAndCachePaymentPin] setItemAsync failed:", wErr);
      }
      return false;
    }

    // If server reports invalid/wrong pin, that implies a PIN exists
    if (looksLikeInvalidPin(rawErrorLower)) {
      try {
        await SecureStore.setItemAsync(key, "true");
      } catch (wErr) {
        console.warn("[checkAndCachePaymentPin] setItemAsync failed:", wErr);
      }
      return true;
    }

    console.warn(
      "[checkAndCachePaymentPin] ambiguous server response, defaulting to NO PIN. rawError:",
      rawError,
      "response:",
      response
    );
    try {
      await SecureStore.setItemAsync(key, "false");
    } catch (wErr) {
      console.warn("[checkAndCachePaymentPin] setItemAsync failed:", wErr);
    }
    return false;
  } catch (err) {
    console.error("[checkAndCachePaymentPin] Error during check:", err);
    // fallback: return any cached value if present, else false
    try {
      const fallback = await SecureStore.getItemAsync(key);

      return fallback === "true";
    } catch (e) {
      console.warn("[checkAndCachePaymentPin] fallback read failed", e);
      return false;
    }
  }
};
