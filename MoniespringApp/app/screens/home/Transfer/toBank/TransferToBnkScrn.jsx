import { View, Text, StyleSheet } from "react-native";
import {
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Colors, GlobalStyles } from "../../../../constants/Colors";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import ThemedDivider from "../../../../components/themedui/ThemedDivider";
import ThemedView from "../../../../components/themedui/ThemedView";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import ThemedText from "../../../../components/themedui/ThemedText";
import GlobalInputBx from "../../../../components/input/GlobalInputBx";
import Spacer from "../../../../components/themedui/Spacer";
import AmountHeader from "../../../../components/amountbox/AmountHeader";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import BankInput from "../components/BankInput";


import React from "react";

const TransferToBnkScrn = () => {
  return (
    <ThemedScrolled>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ThemedView style={GlobalStyles.allContainer}>
            <BankInput />
          </ThemedView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ThemedScrolled>
  );
};

export default TransferToBnkScrn;

const styles = StyleSheet.create({
  container: {
    flex: 1,

  },
});
