import { createContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState("light");

  useEffect(() => {
    const loadMode = async () => {
      try {
        const stored = await AsyncStorage.getItem("themeMode");
        if (stored) {
          setMode(stored);
        } else {
          await AsyncStorage.setItem("themeMode", "light");
          setMode("light");
        }
      } catch (e) {
        console.error("Error loading theme mode:", e);
      }
    };
    loadMode();
  }, []);

  const toggleTheme = async (newMode) => {
    if (!newMode || newMode === mode) {
      return;
    }

    try {
      setMode(newMode);
      await AsyncStorage.setItem("themeMode", newMode);
    } catch (e) {
      console.error("Error toggling theme:", e);
    }
  };

  const useSystemTheme = async () => {
    if (mode === "system") return;

    try {
      setMode("system");
      await AsyncStorage.setItem("themeMode", "system");
    } catch (e) {
      console.error("Error switching to system theme:", e);
    }
  };

  const resolvedTheme = mode === "system" ? systemColorScheme || "light" : mode;

  return (
    <ThemeContext.Provider
      value={{
        currentTheme: resolvedTheme,
        toggleTheme,
        useSystemTheme,
        isSystemTheme: mode === "system",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
