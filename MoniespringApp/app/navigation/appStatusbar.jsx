// components/AppStatusBar.jsx
import React, { useContext, useEffect } from "react";
import { Platform, StatusBar as RNStatusBar } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { ThemeContext } from "@react-navigation/native";
/**
 * Transparent status bar that only controls icon tint.
 * - Background is transparent so UI is visible behind the bar.
 * - Icon color (tint) set based on theme: dark (black) or light (white).
 * - Uses RN StatusBar.setBarStyle for explicit runtime control on Android.
 *
 * Use once at app root. Make sure screens use SafeAreaView / paddingTop to avoid overlap.
 */
export default function AppStatusBar() {
  const themeCtx = useContext(ThemeContext);
  // ThemeProvider resolves "system" -> "light" | "dark" as currentTheme
  const resolved = themeCtx?.currentTheme || "light";
  const isDark = resolved === "dark";

  // Android: dark icons require API 23+
  const androidSupportsDarkIcons =
    Platform.OS !== "android" || Platform.Version >= 23;

  // Desired RN bar styles (for icons)
  // 'light-content' -> white icons
  // 'dark-content' -> dark icons (black)
  const rnBarStyle = isDark
    ? "light-content"
    : androidSupportsDarkIcons
    ? "dark-content"
    : "light-content";
  // Expo style (iOS friendly)
  const expoStyle = isDark ? "light" : "dark";

  useEffect(() => {
    // Force the runtime bar style (helps on some Android devices/ROMs)
    try {
      RNStatusBar.setBarStyle(rnBarStyle, true);
      // Make the actual background transparent on Android
      if (Platform.OS === "android") {
        // second param animated (true) is optional
        RNStatusBar.setBackgroundColor("transparent", true);
        RNStatusBar.setTranslucent(true);
      }
      console.log(
        `[AppStatusBar] applied rnBarStyle=${rnBarStyle}, translucent=true`
      );
      if (
        Platform.OS === "android" &&
        rnBarStyle === "dark-content" &&
        !androidSupportsDarkIcons
      ) {
        console.warn(
          "[AppStatusBar] Android API < 23: dark-content not supported — icons will remain light."
        );
      }
    } catch (e) {
      console.warn("[AppStatusBar] setBarStyle/setBackgroundColor failed:", e);
    }
  }, [rnBarStyle, androidSupportsDarkIcons]);

  return (
    <>
      {/* RN StatusBar controls Android background/translucency and icon style */}
      <RNStatusBar
        translucent={true}
        backgroundColor="transparent"
        barStyle={rnBarStyle} // still useful, but we also call setBarStyle
      />

      {/* ExpoStatusBar for iOS semantics (style 'light'|'dark') */}
      <ExpoStatusBar style={expoStyle} translucent={true} />
    </>
  );
}
