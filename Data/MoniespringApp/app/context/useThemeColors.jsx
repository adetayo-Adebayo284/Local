// useThemeColors.js
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { Colors } from "../constants/Colors";

export const useThemeColors = () => {
  const { currentTheme } = useContext(ThemeContext);
  return Colors[currentTheme] || Colors.light;
};
