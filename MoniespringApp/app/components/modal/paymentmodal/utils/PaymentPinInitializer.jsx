import { useEffect, useRef } from "react";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { useNavigation } from "@react-navigation/native";
import { checkAndCachePaymentPin } from "./checkAndCachePaymentPin";

export const PaymentPinInitializer = () => {
  const { user } = useUser();
  const navigation = useNavigation();
  const hasNavigatedRef = useRef(false); // ensure we navigate only once

  useEffect(() => {
    if (!user?.usersDocId) return;

    (async () => {
      try {
        const hasPin = await checkAndCachePaymentPin(user.usersDocId, {
          forceServer: true,
        });

        if (!hasPin && !hasNavigatedRef.current) {
          hasNavigatedRef.current = true;

          // ✅ Navigate to PaymentPinReminder and block the user
          navigation.navigate("PaymentPinSetup");
        }
      } catch (e) {
        console.warn("Payment PIN check failed:", e);
      }
    })();
  }, [user?.usersDocId]);

  return null;
};
