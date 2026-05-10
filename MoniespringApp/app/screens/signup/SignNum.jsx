import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Colors, GlobalStyles } from "../../constants/Colors";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import GlobalInputBx from "../../components/input/GlobalInputBx";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import MainLoader from "../../components/loaders/MainLoader";
import FontSizes from "../../constants/FontSize";
import CardModal from "../../components/modal/CardModal";
import AlreRef from "../../components/signupLs/AlreRef";
import TermsAgreement from "../../components/terms/TermsAgreement";
import { useSignupHandler } from "../../hooks/signup/useSignupHandler";
import { cleanAndFormatPhone } from "../../utils/signup/PhoneUtils";
import StepProgress from "../../components/steps/StepProgress";
import BottomListModal from "../../components/modal/BottomListModal";
import { CountryList } from "../../script/countryList/countryList";
const SignNum = () => {
  const bottomModalRef = useRef();

  const {
    phone,
    setPhone,
    error,
    loading,
    agree,
    showModal,
    modalDescription,
    modalType,
    handleAgreeToggle,
    handleNext,
    handleCloseModal,
    navigateLogin,
    setError,
  } = useSignupHandler();

  return (
    <>
      <Spacer height={15} />
      <StepProgress currentStep={1} totalSteps={8} size={35} strokeWidth={3} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ThemedScrolled style={{ flex: 1 }}>
            <ThemedView style={styles.container}>
              <View style={[GlobalStyles.allContainer]}>
                <HeaderlogoTitle
                  title="Enter your phone number"
                  contentPrefix="Enter a valid phone number, which will be stored and used to create your "
                  strongText="Moniespring"
                  contentSuffix="account"
                />
                <Spacer height={25} />
                <GlobalInputBx
                  placeholder="Enter Phone Number"
                  keyboardType={
                    Platform.OS === "ios" ? "number-pad" : "numeric"
                  }
                  value={phone}
                  onChangeText={(input) => {
                    const formatted = cleanAndFormatPhone(input);
                    setPhone(formatted);
                    if (error) setError("");
                  }}
                  autoFocus={false}
                  showFlag={true}
                  countryCode="+234"
                  errorVisible={!!error}
                  errorMessage={error}
                  errorBackgroundColor={Colors.warning}
                  errorTextColor="#ffffff"
                  maxLength={13}
                  formatAsPhone={true}
                  imagePress={true}
                  imageOnPress={() => bottomModalRef.current?.show()}
                />
                <Spacer height={25} />
                <AlreRef
                  promptText="Got an invite code?"
                  actionText="Use here"
                  onPress={navigateLogin}
                />
                <Spacer height={10} />
                <AlreRef
                  promptText="Already registered?"
                  actionText="Login here"
                  onPress={navigateLogin}
                />
                <Spacer height={10} />
                <ThemedBtn
                  title="Next"
                  onPress={handleNext}
                  disabled={!phone}
                  visible={true}
                  width="90%"
                />
                <Spacer height={15} />
                <TermsAgreement
                  checked={agree}
                  onToggle={handleAgreeToggle}
                  onTermsPress={() => navigation.navigate("Terms")}
                  onPrivacyPress={() => navigation.navigate("Privacy")}
                />
                <MainLoader visible={loading} preventBackGesture />
              </View>
            </ThemedView>
          </ThemedScrolled>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
      <CardModal
        visible={showModal}
        onCancel={handleCloseModal}
        onConfirm={modalType === "terms" ? handleCloseModal : navigateLogin}
        description={modalDescription}
        singleBtn={true}
        cancelText={modalType === "terms" ? "Confirm" : "Login now"}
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

export default SignNum;
