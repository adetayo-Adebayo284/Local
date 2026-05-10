import React, { useRef } from "react";
import { View, Button, Alert } from "react-native";
import PaymentPin from "../../../components/modal/paymentpin/PaymentPin";
import Spacer from "../../../components/themedui/Spacer";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import { useNavigation } from "@react-navigation/native";
import bcrypt from "bcryptjs";
import { databases } from "../../../lib/appwrite"; // adjust path
import { useUser } from "../../../context/UserContext"; // adjust path

const SmsAlertSub = () => {
  const pinRef = useRef();
  const navigation = useNavigation();
  const { user } = useUser(); // assuming you use context for user info

  const handleVerifyPin = async (enteredPin) => {
    pinRef.current.hide();

    try {
      if (!user?.usersDocId) {
        return Alert.alert("Error", "User not authenticated.");
      }

      // Fetch hashed PIN from Appwrite
      const userDoc = await databases.getDocument(
        process.env.APPWRITE_DATABASE_ID,
        process.env.APPWRITE_USERS_COLLECTION_ID,
        user.usersDocId
      );

      const hashedPin = userDoc?.userPaymentPin;
      if (!hashedPin) {
        return Alert.alert("Error", "No PIN found on your account.");
      }

      // Compare entered PIN with hashed PIN
      const match = await bcrypt.compare(enteredPin, hashedPin);

      if (match) {
        Alert.alert("Success ✅", "PIN verified successfully!");
      } else {
        Alert.alert("Incorrect PIN ❌", "The PIN you entered is incorrect.");
      }
    } catch (err) {
      console.error("PIN check failed:", err.message);
      Alert.alert("Error", "Something went wrong while verifying PIN.");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Enter PIN" onPress={() => pinRef.current.show()} />

      <PaymentPin
        ref={pinRef}
        onComplete={handleVerifyPin}
        onForgot={() => {
          console.log("Forgot PIN pressed");
        }}
      
      />

      <Spacer />
      <ThemedBtn
        title="Navigate"
        onPress={() => navigation.navigate("PaymentPinSetup")}
      />
    </View>
  );
};

export default SmsAlertSub;
