import React, { createContext, useContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { verifyPayPin } from "../utils/VerifyPayPins";
import { useUser } from "../../../../context/user/usercontext/UserContext";

const PaymentPinContext = createContext();

export const PaymentPinProvider = ({ children }) => {
  const { user } = useUser(); // assumes you have user context
  const [hasPaymentPin, setHasPaymentPin] = useState(null);

  // Preload PIN cache on user load
  useEffect(() => {
    if (!user?.usersDocId) return;

    const preloadPin = async () => {
      try {
        const cached = await SecureStore.getItemAsync("hasPaymentPin");

        if (cached === "true") setHasPaymentPin(true);
        else if (cached === "false") setHasPaymentPin(false);
        else {
          const response = await verifyPayPin({
            userDocId: user.usersDocId,
            pin: "any",
            mode: "check",
          });
          const pinExists =
            response.success && !response.data?.error?.includes("No PIN set");

          await SecureStore.setItemAsync(
            "hasPaymentPin",
            pinExists ? "true" : "false"
          );
          setHasPaymentPin(pinExists);
        }
      } catch (err) {
        console.error("Failed to preload payment PIN:", err);
        const fallback = await SecureStore.getItemAsync("hasPaymentPin");
        setHasPaymentPin(fallback === "true");
      }
    };

    preloadPin();
  }, [user?.usersDocId]);

  // Function to manually update PIN cache (after setting new PIN)
  const updatePaymentPin = async (pinExists) => {
    try {
      await SecureStore.setItemAsync(
        "hasPaymentPin",
        pinExists ? "true" : "false"
      );
      setHasPaymentPin(pinExists);
    } catch (err) {
      console.error("Failed to update payment PIN cache:", err);
    }
  };

  return (
    <PaymentPinContext.Provider value={{ hasPaymentPin, updatePaymentPin }}>
      {children}
    </PaymentPinContext.Provider>
  );
};

// Hook for easy access
export const usePaymentPin = () => useContext(PaymentPinContext);
