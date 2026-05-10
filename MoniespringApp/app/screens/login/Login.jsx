import {
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import React,  { useRef } from "react";
import { Colors, GlobalStyles } from "../../constants/Colors";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import GlobalInputBx from "../../components/input/GlobalInputBx";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import CardModal from "../../components/modal/CardModal";
import Spacer from "../../components/themedui/Spacer";
import AlreRef from "../../components/signupLs/AlreRef";
import FontSizes from "../../constants/FontSize";
import { useLoginHandler } from "../../hooks/login/useLoginHandler";
import { useRoute } from "@react-navigation/native";
import { CountryList } from "../../script/countryList/countryList";
import BottomListModal from "../../components/modal/BottomListModal";
import ErrCardModal from "../../components/modal/ErrCardModal";

const Login = () => {
  const route = useRoute();
  const phonePrefill = route?.params?.phonePrefill || "";
  const bottomModalRef = useRef();

  const {
    emailOrPhone,
    setEmailOrPhone,
    isNextEnabled,
    isLoading,
    loginError,
    modal,
    handleNext,
    handleNavigateToSignUp,
    handleCloseModal,
    setLoginError,
  } = useLoginHandler(phonePrefill);

  return (
    <>
      <Spacer height={20} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ThemedView style={styles.container}>
            <ThemedView style={[GlobalStyles.allContainer]}>
              <HeaderlogoTitle title="Login Moniespring" />
              <Spacer height={5} />
              <GlobalInputBx
                placeholder="Mobile No./Email"
                keyboardType="email-address"
                value={emailOrPhone}
                onChangeText={(text) => {
                  setEmailOrPhone(text);
                  if (loginError.visible) {
                    setLoginError({ visible: false, message: "" });
                  }
                }}
                showFlag
                countryCode="+234"
                errorVisible={loginError.visible}
                errorMessage={loginError.message}
                errorBackgroundColor={Colors.warning}
                errorTextColor="#ffffff"
                imagePress={true}
                imageOnPress={() => bottomModalRef.current?.show()}
              />

              <Spacer height={20} />
              <AlreRef
                promptText=" Don't have an account?"
                actionText="Sign up here"
                onPress={handleNavigateToSignUp}
              />
              <Spacer height={25} />
              <ThemedBtn
                title="Login"
                onPress={handleNext}
                disabled={!isNextEnabled}
                loading={isLoading}
                visible
                width="90%"
              />
            </ThemedView>
          </ThemedView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
      <CardModal
        visible={modal.visible}
        onConfirm={handleNavigateToSignUp}
        onCancel={handleCloseModal}
        description={modal.desc}
        singleBtn={true}
        cancelText="Sign up now"
        allowBackdropDismiss={false}
        allowBackGestureDismiss={false}
        showCloseIcon={true}
      />
      <BottomListModal
        ref={bottomModalRef}
        title="Select Country"
        data={CountryList}
        showFlag={true}
        maxHeight="50%"
        onSelect={(country) => console.log("Selected:", country)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 5,
  },
  donthaveCnt: {
    flexDirection: "row",
    alignItems: "center",
  },
  donthaveTxt: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  link: {
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginLeft: 5,
  },
});

export default Login;
