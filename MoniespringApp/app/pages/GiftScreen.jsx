import React, { useRef } from "react";
import { StyleSheet } from "react-native";
import { SafeLayout } from "../components/safelayout/SafeLayout";
import ToastMessage from "../components/ToastMessage";
import ThemedCard from "../components/themedui/ThemedCard";
import ThemedText from "../components/themedui/ThemedText";
import ThemedBtn from "../components/themedui/ThemedBtn";
import UseDoubleBackExit from "../hooks/UseDoubleBackExit";
import { useUser } from "../context/UserContext";
import { useThemeColors } from "../context/useThemeColors";
import { COUNTRIES } from "../script/countryList/countryList";
import BottomListModal from "../components/modal/BottomListModal";
import FpLogin from "../screens/login/FpLogin";

const GiftScreen = () => {
  const { userProfile } = useUser();
  UseDoubleBackExit();
  const theme = useThemeColors();
  const modalRef = useRef();

  return (
    <SafeLayout styles={styles.container}>
      <ThemedText>Loan Page</ThemedText>

      <ThemedCard style={styles.box}>
        <ThemedText>{userProfile.email}</ThemedText>
        <ThemedText>{userProfile.mobile}</ThemedText>
        <ThemedText>{userProfile.mobile?.slice(1)}</ThemedText>
      </ThemedCard>

      <ThemedBtn
        title="Apply for Loan"
        onPress={() => modalRef.current?.show()}
      />

      <BottomListModal
        ref={modalRef}
        title=""
        allowBackdrop={false}
        allowBackGesture={false}
        customRender={() => (
          <FpLogin
            showSubdescription={true}
            subdescriptionText="Biometric Login"
            descriptionText="Login quickly and securely with the biometrics stored on this device "
            buttonTitle="Proceed"
            onPress={() => console.log("Manual biometric triggered")}
            imageSource={require("../../assets/images/iconlist/fp.png")}
          />
        )}
      />
    </SafeLayout>
  );
};

export default GiftScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  box: {
    padding: 20,
    width: "90%",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
});
