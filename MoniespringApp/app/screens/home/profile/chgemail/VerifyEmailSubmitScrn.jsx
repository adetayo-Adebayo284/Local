// VerifyEmailSubmitScrn.jsx
import React from "react";
import { StyleSheet } from "react-native";
import ThemedView from "../../../../components/themedui/ThemedView";
import SignEm from "../../../../auth/signup/SignEm";
import Spacer from "../../../../components/themedui/Spacer";
import { spacing } from "../../../../utils/responsive/Spacing";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../../../../context/user/usercontext/UserContext";

const VerifyEmailSubmitScrn = () => {
  const navigation = useNavigation();
  const { user } = useUser();

  return (
    <ThemedView style={styles.sslsCont}>
      <Spacer />
      <SignEm
        title=""
        description="Enter the new email you want to set for this account"
        showStep={false}
        mode="changeEmail"
        onSuccess={({ email, result }) => {
          // SignEm's hook already did the verifyEmailAndSendOtp call and returned `result`
          navigation.navigate("SignEmVerify", {
            emailParam: email,
            initialDevOtp: result?.devOtp ?? null,
            initialOtpExpires: result?.expiresIn ?? 300,
            mode: "changeEmail",
            userId: user?.$id,
          });
        }}
      />
    </ThemedView>
  );
};

export default VerifyEmailSubmitScrn;

const styles = StyleSheet.create({
  sslsCont: {
    flex: 1,
    paddingTop: spacing.pV60,
    paddingBottom: 40,
    justifyContent: "flex-start",
  },
});
