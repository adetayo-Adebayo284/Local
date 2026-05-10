import { BackHandler } from "react-native";
import { GlobalStyles } from "../../../constants/Colors";
import React, { useState, useRef, useEffect } from "react";
import ThemedView from "../../../components/themedui/ThemedView";
import Spacer from "../../../components/themedui/Spacer";
import HeaderlogoTitle from "../../../components/header/HeaderlogoTitle";
import PasscodeInput from "../../../components/passwordsInput/PasscodeInput";
import CustomKeypad from "../../../components/custompad/CustomKeypad";
import MainLoader from "../../../components/loaders/MainLoader";
import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useUser } from "../../../context/UserContext";

const PaymentPinSetup = () => {
  const navigation = useNavigation();
  const hasPoppedRef = useRef(false);
  const { updatePaymentPin } = useUser();
  const keypadRef = useRef();
  const passRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [finalPin, setFinalPin] = useState("");

  const handlePinComplete = async (pin) => {
    if (loading) return;

    setFinalPin(pin);
    keypadRef.current?.hide?.();
    setLoading(true);

    try {
      await updatePaymentPin(pin);
      setLoading(false);
      navigation.navigate("PaymentSucess");
    } catch (err) {
      setLoading(false);
      console.error("Failed to set payment PIN:", err.message);
    }
  };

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

  return (
    <>
      <Spacer height={10} />
      <ThemedScrolled style={{ flex: 1 }}>
        <ThemedView style={GlobalStyles.allContainer}>
          <HeaderlogoTitle
            title="Set up your Payment PIN"
            contentPrefix="Enter a 4-Digit payment pin and must contain numbers which cannot be repeated or consecutive"
          />
          <Spacer height={25} />
          <PasscodeInput
            ref={passRef}
            keypadRef={keypadRef}
            groupMode="AB"
            pinLength={4}
            passLabel="Set Your 4-Digit Payment PIN"
            confirmPassLabel="Confirm Your PIN"
            onSingleComplete={handlePinComplete}
            showForgotLink={false}
            validationType="paymentPin"
          />
        </ThemedView>
      </ThemedScrolled>

      {/* Show MainLoader when loading */}
      {loading && <MainLoader preventBackGesture />}

      <CustomKeypad
        initialVisible={true}
        ref={keypadRef}
        onKeyPress={(val) => {
          passRef.current?.handleKeyPress?.(val);
        }}
        onDelete={() => {
          passRef.current?.handleDelete?.();
        }}
      />
    </>
  );
};

export default PaymentPinSetup;
