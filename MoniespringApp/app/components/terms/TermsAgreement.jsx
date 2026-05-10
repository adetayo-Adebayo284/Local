import React from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import FontSizes from "../../constants/FontSize";
import { Colors } from "../../constants/Colors";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";
import * as Haptics from "expo-haptics";

// Rename to clearly reflect what the images actually are
const checkedImage = require("../../../assets/images/iconlist/checkTrue.png"); // ✅ ticked box
const uncheckedImage = require("../../../assets/images/iconlist/checkFalse.png"); // ⬜ empty box

const TermsAgreement = ({
  checked = false,
  onToggle,
  onTermsPress,
  onPrivacyPress,
  checkedIcon = checkedImage,
  uncheckedIcon = uncheckedImage,
}) => {
  const theme = useThemeColors();

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={handleToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        style={styles.checkboxWrapper}
        android_ripple={{
          color: checked ? theme.tint : theme.ripple,
          borderless: false,
          radius: 300,
        }}
      >
        <Image
          source={checked ? uncheckedIcon : checkedIcon}
          style={styles.checkboxImage}
        />
        
      </Pressable>

      <ThemedText style={styles.text}>
        I have read, understood and agreed to the{" "}
        <Text style={styles.link} onPress={onTermsPress}>
          Terms & Conditions
        </Text>{" "}
        and{" "}
        <Text style={styles.link} onPress={onPrivacyPress}>
          Privacy Policy
        </Text>
        .
      </ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    flexWrap: "wrap",
  },
  checkboxWrapper: {
    width: 24,
    height: 24,
    marginTop: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxImage: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  text: {
    flex: 1,
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  link: {
    color: Colors.primary,
    fontFamily: "Poppins-Medium", // emphasis for links
  },
});

export default TermsAgreement;
