
import React from "react";
import { useRoute, useNavigation } from "@react-navigation/native";
import SignComplete from "../signup/SignComplete";

const passResetImage = require("../../../assets/images/iconlist/success.png");

const PassRecSuccess = () => {
  const route = useRoute();
  const navigation = useNavigation();

  // try several param names that different flows might use
  const phonePrefill =
    route?.params?.phonePrefill ??
    route?.params?.phone ??
    route?.params?.userPhone ??
    "";

  const handlePress = () => {
    navigation.replace("Login", { phonePrefill, forceRefresh: true });
  };

  return (
    <SignComplete
      showLogo={false}
      imageSource={passResetImage}
      successText={"Successful"}
      description={"Your new passcode has been set."}
      buttonTitle={"Okay"}
      onPress={handlePress}
    />
  );
};

export default PassRecSuccess;
