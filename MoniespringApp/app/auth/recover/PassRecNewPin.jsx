import SignPasscode from "../signup/SignPasscode";
import React from "react";
import { useRoute } from "@react-navigation/native";

const PassRecNewPin = () => {
  const route = useRoute();
  const userId = route?.params?.userId ?? null;

  return (
    <>
      <SignPasscode mode="forgotPasscode" userId={userId} />
    </>
  );
};

export default PassRecNewPin;
