import { StyleSheet, View, BackHandler } from "react-native";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import LottieView from "lottie-react-native";
import FontSizes from "../../../constants/FontSize";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import React, { useRef } from "react";
import { GlobalStyles } from "../../../constants/Colors";

import ThemedScrolled from "../../../components/themedui/ThemedScrolled";

const PaymentSucess = () => {
  const hasPoppedRef = useRef(false);
  const navigation = useNavigation();

  return (
    <ThemedScrolled
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <ThemedView style={styles.topContent}>
        <LottieView
          source={require("../../../../assets/animations/Lock animation.json")}
          autoPlay
          loop={false}
          style={styles.lottie}
        />

        <ThemedText style={styles.successText}>Success!</ThemedText>

        <ThemedText style={styles.description}>
          Your Payment PIN has been set up successfully
        </ThemedText>
      </ThemedView>

      {/* Bottom Button */}
      <ThemedBtn
        width="85%"
        paddingVertical={15}
        title={"Got it"}
        fontSize={FontSizes.sm}
        style={GlobalStyles.fixedBtn}
        onPress={() => {
          if (!hasPoppedRef.current) {
            hasPoppedRef.current = true;
            navigation.pop(5);
          }
        }}
      />
    </ThemedScrolled>
  );
};

export default PaymentSucess;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    position: "relative",
  },
  content: {
    alignItems: "center",
    justifyContent: "flex-start",
  },
  // …other styles

  topContent: {
    alignItems: "center",
  },
  lottie: {
    width: 170,
    height: 170,
  },
  successText: {
    fontSize: FontSizes.xm,
    fontFamily: "Poppins-Bold",
    marginTop: 10,
  },
  description: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    marginTop: 8,
  },
});
