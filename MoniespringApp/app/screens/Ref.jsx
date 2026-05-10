// ExampleCaller.js
import React from "react";
import { View, Button } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ModalActions } from "../components/customBottmSheet/utils/ModalActions";

export default function ExampleCaller() {
  const navigation = useNavigation();

  // wherever you trigger payment pin
  const openPaymentPin = () => {
    const actionId = `payment_pin_${Date.now()}`;

    // Provide an onConfirm handler that will be called by the sheet
    ModalActions[actionId] = {
      onConfirm: async (pin) => {
        // verify with your server
        const ok = await api.verifyPaymentPin(pin);
        if (!ok) {
          // show an error modal or toast here
          // return false -> keep sheet open
          return false;
        }

        // ok -> proceed with payment, return true (or undefined) to allow sheet to close
        await doPayment();
        return true;
      },
    };

    navigation.navigate("PaymentPinSheet", {
      actionId,
     
    });
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Open payment pin" onPress={openPaymentPin} />
    </View>
  );
}

// fake verify helper
async function fakeVerifyPin(pin) {
  // simulate network
  await new Promise((r) => setTimeout(r, 600));
  // accept only "1234"
  return pin === "1234";
}
