import React, { useRef } from "react";
import { useRoute, useNavigation } from "@react-navigation/native";
import { Alert } from "react-native";
import { login } from "../../context/user/usercontext/userAuth";
import { useUser } from "../../context/user/usercontext/UserContext";
import SignNumOtp from "../signup/SignNumOtp";

const SessionOtp = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {
    user,
    ready: userReady,
    loading: userLoading,
    getCurrentUser,
  } = useUser();

  // This tiny ref fixes everything
  const loaderShown = useRef(false);

  const showLoader = (dbg = true) => {
    if (loaderShown.current) return;
    loaderShown.current = true;
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (!loaderShown.current) return;
    loaderShown.current = false;
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const userIdentifier = route?.params?.phone;
  const passcodeHash = route?.params?.passcodeHash;
  const onSuccess = route?.params?.onSuccess;

  const handleOnVerified = async (payload) => {
    try {
      if (typeof onSuccess === "function") {
        await onSuccess(payload);
        return;
      }

      if (route?.params?.mode === "login" && passcodeHash) {
        console.log(
          "[SessionOtp] Resuming login after OTP verification (start)"
        );

        showLoader(); // safe & tracked

        try {
          await login(
            userIdentifier,
            passcodeHash,
            getCurrentUser,
            false,
            true
          );

          await getCurrentUser();

          // wait max 8 seconds for user context
          const start = Date.now();
          while (Date.now() - start < 8000) {
            if (user && userReady && !userLoading) break;
            await new Promise((r) => setTimeout(r, 200));
          }
        } finally {
          hideLoader(); // always hides, never stuck
        }

        navigation.replace("Tabs");
        return;
      }

      navigation.replace("Tabs");
    } catch (e) {
      hideLoader(); // even on error → clean

      console.warn("SessionOtp onVerified handler error:", e);
      Alert.alert(
        "Login Failed",
        "Unable to complete login. Please try again."
      );
      navigation.goBack();
    }
  };

  return <SignNumOtp onVerified={handleOnVerified} />;
};

export default SessionOtp;
