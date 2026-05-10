import { useSafeAreaInsets } from "react-native-safe-area-context";
import ThemedCard from "../themedui/ThemedCard";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";

import React from "react";

const HeaderLayout = ({
  title = "",
  fontSize = FontSizes.xmmm,
  fontFamily = "Poppins-Medium",
  backgroundColor,
  color,
}) => {
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();

  return (
    <ThemedCard
      style={{
        paddingTop: insets.top,
        height: 65 + insets.top,
        backgroundColor: backgroundColor || theme.bgSecondary,
        justifyContent: "center",
        paddingHorizontal: spacing.pH16,
      }}
    >
      <ThemedText
        style={{
          fontSize,
          fontFamily,
          color: color || theme.text, 
        }}
      >
        {title}
      </ThemedText>
    </ThemedCard>
  );
};

export default HeaderLayout;
