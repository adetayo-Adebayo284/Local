import React from "react";
import { useRoute, useNavigation } from "@react-navigation/native";
import SignNumOtp from "../signup/SignNumOtp";

const PassRecOtp = () => {
  const route = useRoute();
  const navigation = useNavigation();

  // params passed from PassRecStart
  const routePhone = route?.params?.phone ?? null;
  const routeUserId = route?.params?.userId ?? null;
  const routeMode = route?.params?.mode ?? "forgotLoginPin";

  const handleOtpVerified = (payload) => {
    const phone = payload?.identifier ?? routePhone;
    navigation.navigate("PassRecIdType", {
      phone,
      userId: routeUserId,
      mode: routeMode,
    });
  };

  return (
    <>
      <SignNumOtp onVerified={handleOtpVerified} />
    </>
  );
};

export default PassRecOtp;
