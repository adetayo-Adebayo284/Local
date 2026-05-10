import React from "react";
import { Pressable, StyleSheet, TouchableOpacity } from "react-native";
import RightAr from "../icons/seticons/RightAr";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedText from "../themedui/ThemedText";
import FontSizes from "../../constants/FontSize";

const AlreRef = ({
  promptText = "Have a referral code?",
  actionText = "Use here",
  onPress,
  containerStyle,
  activeOpacity = 0.7,
}) => {
  const theme = useThemeColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={activeOpacity}
      style={[
        styles.container,
        containerStyle,
        { backgroundColor: theme.bgSecondary },
      ]}
    >
      <ThemedText style={styles.textContainer}>
        <ThemedText style={styles.mainText}>
          {promptText}
          <ThemedText style={[styles.refText, { color: theme.constColor }]}>
            {"   "}
            {actionText}
          </ThemedText>
        </ThemedText>
      </ThemedText>
      <RightAr size={18} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 20,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "yellow",
  },
  textContainer: {
    flex: 1,
  },
  mainText: {
    fontSize: FontSizes.xs,
    padding: 3,
  },
  refText: {
    fontFamily: "Poppins-Regular",
  },
});

export default AlreRef;
