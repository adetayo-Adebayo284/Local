import React from "react";
import { View } from "react-native";
import Login from "../login/Login";
import { useRoute, useNavigation } from "@react-navigation/native";

const PassRecStart = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const phonePrefill = route?.params?.phonePrefill ?? "";

  return (
    <View style={{ flex: 1 }}>
      <Login
        phonePrefill={phonePrefill}
        onSuccess={(user) => {
          navigation.replace("PassRecOtp", {
            phone: user.phone || user.email,
            userId: user.$id,
            mode: "forgotLoginPin",
          });
        }}
      />
    </View>
  );
};

export default PassRecStart;
