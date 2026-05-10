import React from "react";
import { View, StyleSheet, Keyboard } from "react-native";

import ThemedBtn from "../../../../../components/themedui/ThemedBtn";
import GlobalInputBx from "../../../../../components/input/GlobalInputBx";
import ThemedGray from "../../../../../components/themedui/ThemedGray";
import Spacer from "../../../../../components/themedui/Spacer";
import FontSizes from "../../../../../constants/FontSize";
import ThemedText from "../../../../../components/themedui/ThemedText";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import { spacing } from "../../../../../utils/responsive/Spacing";
import { Colors } from "../../../../../constants/Colors";

const ReferInput = ({
  value = "",
  onChangeText = () => {},
  onPress = () => {},
  loading = false,
  errorVisible = false,
  errorMessage = "Invalid code! Please try again",
  placeholder = "Enter Code",
  btnTitle = "Apply Code",
  btnPaddingVertical = 12,
  onSubmitEditing,
}) => {
  return (
    <ThemedCard style={styles.refInputCont}>
      <View style={styles.refInputContent}>
        <ThemedText style={styles.refInputTitle}>
          Have a referral code?
        </ThemedText>
        <ThemedGray style={styles.refInputsubTitle}>
          Enter your referral code here
        </ThemedGray>

        <Spacer height={22} />

        <GlobalInputBx
          placeholder={placeholder}
          errorVisible={errorVisible}
          value={value}
          onChangeText={onChangeText}
          errorMessage={errorMessage}
          errorTextColor={Colors.warning}
          onSubmitEditing={onSubmitEditing ?? onPress}
          returnKeyType="done"
          blurOnSubmit={true}
        />

        <Spacer />

        <ThemedBtn
          title={btnTitle}
          loading={loading}
          paddingVertical={btnPaddingVertical}
          width={"90%"}
          onPress={async () => {
            Keyboard.dismiss();
            await onPress();
            if (typeof onSuccessClose === "function") {
              onSuccessClose();
            }
          }}
        />
      </View>
    </ThemedCard>
  );
};

export default ReferInput;

const styles = StyleSheet.create({
  refInputCont: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    paddingHorizontal: spacing.pH20,
  },

  refInputContent: {
    marginTop: 8,
  },
  refInputTitle: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
    textAlign: "center",
    marginBottom: 6,
  },
  refInputsubTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
