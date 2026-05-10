// SignComplete.js

import React, { useState, useEffect } from "react";
import { StyleSheet, Image, BackHandler } from "react-native";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import LottieView from "lottie-react-native";
import { useUser } from "../../context/UserContext";
import MainLoader from "../../components/loaders/MainLoader";
import Spacer from "../../components/themedui/Spacer";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import appLogo from "../../auth/images/loogo.png";

const SignComplete = () => {
  const { getCurrentUser, ninProfile } = useUser();
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    const backAction = () => {
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const handleContinue = async () => {
    setLoading(true);
    setTimeout(async () => {
      try {
        await getCurrentUser();
      } catch (error) {
        console.error("❌ Failed to refresh user context:", error);
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <>
      <Image source={appLogo} style={styles.logo} />
      <ThemedView style={styles.container}>
        <LottieView
          source={require("../../../assets/animations/welcome.json")}
          autoPlay
          loop={false}
          style={styles.lottie}
        />
        <Spacer height={20} />
        <ThemedView style={styles.card}>
          <ThemedText style={styles.successText}>
            You're all set,{" "}
            {ninProfile?.first_name
              ? ninProfile.first_name.toUpperCase()
              : "USER"}
          </ThemedText>

          <Spacer height={10} />
          <ThemedText style={styles.description}>
            Account created successfully
          </ThemedText>
          <ThemedText style={styles.subdescription}>
            You can now manage your finances with ease
          </ThemedText>
        </ThemedView>
        <Spacer />
        <ThemedBtn
          width="90%"
          onPress={handleContinue}
          title={"Continue to Dashboard"}
          disabled={loading}
          style={styles.fixedBtn}
        />
      </ThemedView>

      <MainLoader visible={loading} preventBackGesture />
    </>
  );
};

export default SignComplete;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    paddingVertical: 0,
    alignItems: "center",
  },
  successText: {
    fontSize: FontSizes.xm,
    fontFamily: "Poppins-Bold",
  },
  lottie: {
    width: 300,
    height: 300,
  },
  logo: {
    position: "absolute",
    top: 20,
    left: 20,
    width: 80,
    height: 80,
    resizeMode: "contain",
    zIndex: 1,
  },

  description: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
  },
  subdescription: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    marginVertical: spacing.pV10,
  },
  fixedBtn: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    zIndex: 1,
  },
});
