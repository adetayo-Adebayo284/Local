import React, { useRef } from "react";
import {
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
} from "react-native";

import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Colors, GlobalStyles } from "../../constants/Colors";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import GlobalInputBx from "../../components/input/GlobalInputBx";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import StepProgress from "../../components/steps/StepProgress";
import useUnifiedHandler from "../hooks/useUnifiedHandler";

import EmailIc from "../../components/icons/seticons/EmailIc";
import FontSizes from "../../constants/FontSize";

const SignEm = ({
  onSuccess,
  successNavigateTo,
  mode: modeProp = "email", // allow override (e.g. "changeEmail")
  showStep = true,
  currentStep = 4,
  totalSteps = 8,
  title = "What's your Email Address",
  description = "Enter the email address you want to use for this account",
} = {}) => {
  const navigation = useNavigation();
  const hasPoppedRef = useRef(false);

  // use merged hook in email mode
  // const { email, setEmail, error, setError, loading, handleNext } =
  //   useUnifiedHandler({ mode: "email", onSuccess, successNavigateTo });
  const { email, setEmail, error, setError, loading, handleNext } =
    useUnifiedHandler({ mode: modeProp, onSuccess, successNavigateTo });

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ThemedView style={{ flex: 1 }}>
          {showStep && (
            <StepProgress
              currentStep={currentStep}
              totalSteps={totalSteps}
              size={35}
              strokeWidth={3}
            />
          )}

          <ThemedView style={styles.container}>
            <ThemedView style={GlobalStyles.allContainer}>
              <HeaderlogoTitle title={title} contentPrefix={description} />

              <Spacer height={25} />
              <GlobalInputBx
                placeholder="Email address"
                keyboardType="email-address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError("");
                }}
                autoFocus={false}
                showDivider
                showCountryCode={false}
                showIconComp
                flagIconComponent={<EmailIc />}
                errorVisible={!!error}
                errorMessage={error}
                errorBackgroundColor={Colors.bgErr}
                errorTextColor={Colors.failed}
              />

              <Spacer />

              <ThemedBtn
                title="Next"
                onPress={handleNext}
                disabled={!email}
                visible
                loading={loading}
                paddingVertical={13}
                width={"90%"}
              />
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 5,
  },
});

export default SignEm;
