import React from "react";
import { useRoute } from "@react-navigation/native";
import SignIDveri from "../signup/SignIDveri";

const PassRecIdType = () => {
  const route = useRoute();

  const phone = route?.params?.phone ?? null;
  const userId = route?.params?.userId ?? null;
  const mode = route?.params?.mode ?? "forgotLoginPin";

  return <SignIDveri phone={phone} userId={userId} mode={mode} />;
};

export default PassRecIdType;
