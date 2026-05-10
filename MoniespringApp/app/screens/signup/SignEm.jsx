import React, { useState, useRef } from "react";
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
import { useUser } from "../../context/UserContext";
import MainLoader from "../../components/loaders/MainLoader";

const SignEm = () => {
  const navigation = useNavigation();
  const { signupData, setSignupData, checkEmailExists } = useUser();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const hasPoppedRef = useRef(false);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (!hasPoppedRef.current) {
          hasPoppedRef.current = true;
          navigation.pop(2);
        }
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      const removeListener = navigation.addListener("beforeRemove", (e) => {
        if (!hasPoppedRef.current) {
          e.preventDefault();
          hasPoppedRef.current = true;
          navigation.pop(2);
        }
      });

      return () => {
        backHandler.remove();
        removeListener();
        hasPoppedRef.current = false;
      };
    }, [navigation])
  );

  const handleNext = async () => {
    Keyboard.dismiss();

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const exists = await checkEmailExists(email);
      if (exists) {
        setError("This email is already in use in an existing account.");
        return;
      }

      setSignupData((prev) => ({ ...prev, email }));

      navigation.navigate("SignEmVerify");
    } catch (err) {
      setError("An error occurred while checking the email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ThemedView style={{ flex: 1 }}>
          <StepProgress
            currentStep={4}
            totalSteps={8}
            size={35}
            strokeWidth={3}
          />
          <ThemedView style={styles.container}>
            <ThemedView style={GlobalStyles.allContainer}>
              <HeaderlogoTitle
                title="What's your Email Address"
                contentPrefix="Enter the email address you want to use for this account"
              />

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
                showFlag
                showDivider={false}
                showCountryCode={false}
                flagImage={require("../../../assets/images/iconlist/mailF_ic.png")}
                flagWidth={20}
                flagHeight={20}
                errorVisible={!!error}
                errorMessage={error}
                errorBackgroundColor={Colors.warning}
                errorTextColor="#ffffff"
              />

              <Spacer height={25} />

              <ThemedBtn
                title="Next"
                onPress={handleNext}
                disabled={!email}
                visible
              />
              <MainLoader visible={loading} preventBackGesture />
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
    marginTop: 20,
  },
});

export default SignEm;
