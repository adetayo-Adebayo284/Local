// SignComplete.js
import React, { useState, useEffect } from "react";
import { StyleSheet, Image, BackHandler } from "react-native";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import { useUser } from "../../context/user/usercontext/UserContext";
import MainLoader from "../../components/loaders/MainLoader";
import Spacer from "../../components/themedui/Spacer";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import appLogo from "../../auth/images/loogo.png";
import defaultSuccessImage from "../../../assets/images/iconlist/welcome.png";
import { navigationRef, resetRoot } from "../../navigation/NavigationService";

/**
 * Props:
 * - imageSource: image to show (require(...) or {uri:...}). defaults to defaultSuccessImage
 * - showLogo: boolean, whether to show the appLogo (default: true)
 * - successText: string, overrides "You're all set, {NAME}" (optional)
 * - description: string, overrides "Account created successfully" (optional)
 * - onPress: function, called when button is pressed (optional, falls back to default handleContinue)
 * - buttonTitle: string, button text (optional)
 */
const SignComplete = ({
  imageSource = defaultSuccessImage,
  showLogo = true,
  successText,
  description,
  onPress,
  buttonTitle = "Continue to Dashboard",
}) => {
  const { getCurrentUser, ninProfile } = useUser();
  useEffect(() => {
    console.log("[SignComplete] mounted — ninProfile:", ninProfile);
  }, []);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const backAction = () => true;
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  // Default fallback action (same behaviour as before)
  const handleContinue = async () => {
    console.log("[SignComplete] handleContinue() pressed — starting");
    setLoading(true);
    try {
      console.log("[SignComplete] calling getCurrentUser()");
      await getCurrentUser();
      console.log(
        "[SignComplete] getCurrentUser() resolved — preparing to resetRoot"
      );
      setTimeout(() => {
        if (navigationRef.isReady()) {
          console.log("[SignComplete] resetRoot -> Tabs (direct)");
          resetRoot([{ name: "Tabs" }]);
        } else {
          console.log(
            "[SignComplete] navigationRef not ready, adding listener"
          );
          const unsubscribe = navigationRef.addListener("state", () => {
            if (navigationRef.isReady()) {
              console.log("[SignComplete] resetRoot -> Tabs (from listener)");
              resetRoot([{ name: "Tabs" }]);
              unsubscribe();
            }
          });
        }
      }, 100);
    } catch (error) {
      console.error(
        "[SignComplete] ❌ Failed to continue to dashboard:",
        error
      );
    } finally {
      console.log("[SignComplete] handleContinue() finished — loading false");
      setLoading(false);
    }
  };

  const handleButtonPress = () => {
    if (onPress && typeof onPress === "function") {
      try {
        onPress();
      } catch (e) {
        console.error("SignComplete onPress threw:", e);
      }
    } else {
      handleContinue();
    }
  };

  return (
    <>
      {showLogo && <Image source={appLogo} style={styles.logo} />}

      <ThemedView style={styles.container}>
        <Image
          source={imageSource}
          style={styles.successImage}
          resizeMode="contain"
        />

        <Spacer height={20} />
        <ThemedView style={styles.card}>
          <ThemedText style={styles.successText}>
            {successText
              ? successText
              : `You're all set, ${
                  ninProfile?.first_name
                    ? ninProfile.first_name.toUpperCase()
                    : "USER"
                }`}
          </ThemedText>

          <Spacer height={10} />
          <ThemedText style={styles.description}>
            {description ? description : "Account created successfully"}
          </ThemedText>

          {/* subdescription intentionally removed per your request */}
        </ThemedView>

        <Spacer />
        <ThemedBtn
          width="90%"
          onPress={handleButtonPress}
          title={buttonTitle}
          disabled={loading}
          style={styles.fixedBtn}
          paddingVertical={13}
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
  successImage: {
    width: 250,
    height: 250,
  },
  logo: {
    position: "absolute",
    top: 20,
    left: 20,
    width: 70,
    height: 70,
    resizeMode: "contain",
    zIndex: 1,
  },
  description: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
  },
  fixedBtn: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    zIndex: 1,
  },
});
