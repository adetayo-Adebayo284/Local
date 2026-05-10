import React, { useEffect, useState } from "react";
import { Text, Pressable, StyleSheet, View } from "react-native";
import { Colors } from "../../constants/Colors";
import ThemedText from "../themedui/ThemedText";
import FontSizes from "../../constants/FontSize";

const OtpCounter = ({
  onResend,
  initialSeconds = 60,
  shouldStart,
  showResendButton,
    visible = true, 
}) => {
    if (!visible) return null;
  const [counter, setCounter] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let timer;
    if (shouldStart && counter > 0) {
      timer = setTimeout(() => setCounter((c) => c - 1), 1000);
    } else if (counter === 0) {
      setIsActive(true);
    }
    return () => clearTimeout(timer);
  }, [shouldStart, counter]);

  const handleResend = () => {
    if (isActive) {
      onResend();
      setCounter(initialSeconds);
    }
  };

  return (
    <View style={styles.row}>
      <ThemedText style={styles.text}>Didn’t receive the OTP?</ThemedText>

      {showResendButton ? (
        <Pressable onPress={handleResend} style={styles.resendButton}>
          <Text style={styles.resendText}>Resend</Text>
        </Pressable>
      ) : counter > 0 ? (
        <Text style={styles.counterText}> ({counter}s)</Text>
      ) : (
        <Pressable
          onPress={handleResend}
          disabled={!isActive}
          style={[
            styles.resendButton,
            !isActive && styles.disabledResendButton,
          ]}
        >
          <Text style={styles.resendText}>Resend</Text>
        </Pressable>
      )}
    </View>
  );
};

export default OtpCounter;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
  },
  text: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  counterText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Bold",
    color: Colors.primary,
    marginLeft: 4,
  },
  resendButton: {
    marginLeft: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: Colors.primary,
    borderRadius: 20,
  },
  disabledResendButton: {
    backgroundColor: "#d88589",
    opacity: 0.6,
  },
  resendText: {
    color: "#fff",
    fontSize: 14,
  },
});
