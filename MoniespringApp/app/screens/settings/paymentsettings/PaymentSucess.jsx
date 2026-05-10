import { StyleSheet, View, BackHandler } from "react-native";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import LottieView from "lottie-react-native";
import FontSizes from "../../../constants/FontSize";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import React, { useRef } from "react";

const PaymentSucess = () => {
  const hasPoppedRef = useRef(false);
  const navigation = useNavigation();

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (!hasPoppedRef.current) {
          hasPoppedRef.current = true;
          navigation.pop(3);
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
          navigation.pop(3);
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
    <ThemedView style={styles.container}>
      {/* Top Content */}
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
        width="75%"
        paddingVertical={15}
        title={"Got it"}
        style={styles.fixedBtn}
      />
    </ThemedView>
  );
};

export default PaymentSucess;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
  },
  topContent: {
    alignItems: "center",
  },
  lottie: {
    width: 180,
    height: 180,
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
  fixedBtn: {
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
  },
});
