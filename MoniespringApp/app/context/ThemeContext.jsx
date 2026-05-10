import React, { createContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";
import { navigationRef } from "../navigation/NavigationService";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState("system");

  // Load the saved theme from AsyncStorage
  useEffect(() => {
    const loadMode = async () => {
      const stored = await AsyncStorage.getItem("themeMode");
      if (stored) {
        setMode(stored);
      }
    };
    loadMode();
  }, []);

  const toggleTheme = async (newMode) => {
    if (newMode === mode) return; 

    setMode(newMode);
    await AsyncStorage.setItem("themeMode", newMode);

    if (navigationRef.isReady()) {
      navigationRef.navigate("SplashScreen");
    }
  };

  const useSystemTheme = async () => {
    if (mode === "system") return; 

    setMode("system");
    await AsyncStorage.setItem("themeMode", "system");

    if (navigationRef.isReady()) {
      navigationRef.navigate("SplashScreen");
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
