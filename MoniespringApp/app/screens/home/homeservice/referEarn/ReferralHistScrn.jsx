import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GlobalStyles, Colors } from "../../../../constants/Colors";
import { useThemeColors } from "../../../../context/useThemeColors";
import ReferReHistoryCard from "./components/ReferReHistoryCard";

const ReferralHistScrn = () => {
  const theme = useThemeColors();

  return (
    <LinearGradient
      colors={[Colors.tintLighter, Colors.tintLighter, theme.bgPrimary]}
      locations={[0, 0.3, 1]}
      style={[GlobalStyles.allContainer, styles.gradient]}
    >
      <ReferReHistoryCard />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});

export default ReferralHistScrn;
