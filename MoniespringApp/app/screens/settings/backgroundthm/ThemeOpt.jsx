import { StyleSheet } from "react-native";
import React, { useContext } from "react";
import ThemeOptBtn from "../../../components/ThemeOptBtn";
import { ThemeContext } from "../../../context/ThemeContext";
import { useThemeColors } from "../../../context/useThemeColors";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedText from "../../../components/themedui/ThemedText";
import Spacer from "../../../components/themedui/Spacer";
import IconsMap from "../../../components/icons/IconsMap";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";

const ThemeOpt = () => {
  const { currentTheme, toggleTheme, useSystemTheme, isSystemTheme } =
    useContext(ThemeContext);
  const theme = useThemeColors();

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={[styles.title, { color: theme.text }]}>
        Customize your appearance
      </ThemedText>
      <Spacer height={20} />
      <ThemeOptBtn
        title="Light"
        icon={IconsMap.LightIconPath}
        iconToggle={true}
        onPress={() => toggleTheme("light")}
        isActive={!isSystemTheme && currentTheme === "light"}
      />
      <ThemeOptBtn
        title="Dark"
        icon={IconsMap.DarkIconPath}
        iconToggle={true}
        onPress={() => toggleTheme("dark")}
        isActive={!isSystemTheme && currentTheme === "dark"}
      />
      <ThemeOptBtn
        title="System"
        icon={IconsMap.SystemAuto}
        iconToggle={true}
        onPress={useSystemTheme}
        isActive={isSystemTheme}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.pH12,
  },
  title: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  button: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
});

export default ThemeOpt;
