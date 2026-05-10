import React, { useState } from "react";
import { StyleSheet, ActivityIndicator, View } from "react-native";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedText from "../../components/themedui/ThemedText";
import Spacer from "../../components/themedui/Spacer";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";
import { useBiometricToggle } from "../../screens/settings/loginsettings/biometrics/useBiometricToggle";
import useBiometricSupport from "../../screens/settings/hooks/useBiometricSupport";
import {
  FaceIdIc,
  FingerSmallIc,
} from "../../components/icons/globalicons/ExtraIcons";
import * as SecureStore from "expo-secure-store";

const FpLogin = ({
  onAuthenticated,
  usersDocId,
  onFallback,
  showSubdescription = false,
  subdescriptionText = "Enable Biometric Access",
  descriptionText, // auto-generated now
  buttonTitle, // auto-generated now
  onPress,
  buttonWidth = "55%",
}) => {
  const [loading, setLoading] = useState(false);
  const { authenticateBiometric, setToast } = useBiometricToggle(usersDocId);

  // Auto detect Face ID vs Fingerprint
  const { biometricType } = useBiometricSupport(usersDocId);

  // Auto-switch texts based on biometric type
  const textDescription =
    descriptionText ||
    (biometricType === "Face ID"
      ? "Click to log in with Face ID"
      : "Click to log in with Fingerprint");

  const textButton =
    buttonTitle ||
    (biometricType === "Face ID" ? "Verify with  Face ID" : "Verify with  Fingerprint");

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
      {/* Auto-switch icon */}
      <View style={styles.iconWrap}>
        {biometricType === "Face ID" ? (
          <FaceIdIc width={65} height={65} />
        ) : (
          <FingerSmallIc width={65} height={65} />
        )}
      </View>

      <Spacer height={20} />

      {showSubdescription && (
        <ThemedText style={styles.subdescription}>
          {subdescriptionText}
        </ThemedText>
      )}

      <ThemedText style={styles.description}>{textDescription}</ThemedText>

      <Spacer height={20} />

      <ThemedBtn
        style={[styles.button, { width: buttonWidth }]}
        title={textButton}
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
  iconWrap: {
    width: 65,
    height: 65,
    justifyContent: "center",
    alignItems: "center",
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
