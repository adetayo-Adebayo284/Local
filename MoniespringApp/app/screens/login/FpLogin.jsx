import React, { useState } from "react";
import { Text, Image, StyleSheet, ActivityIndicator, View } from "react-native";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedText from "../../components/themedui/ThemedText";
import Spacer from "../../components/themedui/Spacer";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";
import { useBiometricToggle } from "../../utils/biometrics/useBiometricToggle";
import * as SecureStore from "expo-secure-store";

const FpLogin = ({
  onAuthenticated,
  usersDocId,
  onFallback,
  showSubdescription = false,
  subdescriptionText = "Enable Biometric Access",
  descriptionText = "Click to log in with Fingerprint",
  imageSource = require("../../../assets/images/iconlist/fp.png"),
  buttonTitle = "Verify Fingerprint",
  onPress, 
  buttonWidth = "55%", 
}) => {
  const [loading, setLoading] = useState(false);
  const { authenticateBiometric, setToast } = useBiometricToggle(usersDocId);

  const handleFingerprintPress = async () => {
    if (onPress) {
      onPress();
      return;
    }

    setLoading(true);

    const result = await authenticateBiometric();

    if (result.success) {
      try {
        const pin = await SecureStore.getItemAsync("user_pin");
        if (pin) {
          onAuthenticated?.(pin);
          await SecureStore.deleteItemAsync("user_pin");
        } else {
          setToast({ visible: true, message: "No stored PIN found" });
          onFallback?.();
        }
      } catch (e) {
        setToast({ visible: true, message: "Error retrieving PIN" });
        onFallback?.();
      }
    } else {
      setToast({
        visible: true,
        message: result.error || "Fingerprint failed",
      });
      onFallback?.();
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Image
        source={imageSource}
        style={styles.fingerprint}
        resizeMode="contain"
      />
      <Spacer height={20} />

      {showSubdescription && (
        <ThemedText style={styles.subdescription}>
          {subdescriptionText}
        </ThemedText>
      )}

      {descriptionText && (
        <ThemedText style={styles.description}>{descriptionText}</ThemedText>
      )}

      <Spacer height={20} />

      <ThemedBtn
        style={[styles.button, { width: buttonWidth }]}
        title={buttonTitle}
        onPress={handleFingerprintPress}
      >
        {loading && (
          <ActivityIndicator color="#fff" style={{ marginLeft: 10 }} />
        )}
      </ThemedBtn>
    </View>
  );
};

export default FpLogin;

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.pH20,
  },
  fingerprint: {
    width: 65,
    height: 65,
  },
  description: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    maxWidth: 250,
    textAlign: "center",
  },
  subdescription: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Bold",
  },
  button: {
    paddingVertical: spacing.pV14,
    paddingHorizontal: spacing.pH30,
  },
});
