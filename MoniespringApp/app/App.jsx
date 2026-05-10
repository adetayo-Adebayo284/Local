import React, { useCallback, useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  NavigationContainer,
  useNavigationContainerRef,
} from "@react-navigation/native";
import RootNavigation from "./navigation/RootNavigation";
import { enableScreens } from "react-native-screens";
import * as SplashScreen from "expo-splash-screen";
import * as Font from "expo-font";
import { ThemeProvider } from "./context/ThemeContext";
import { UserProvider } from "./context/UserContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ProfileConfigProvider } from "./context/profile/ProfileConfigContext";
import { NetworkProvider } from "./context/network/NetworkProvider";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { AppLockProvider } from "./context/settings/AppLockContext";
import { toastConfig } from "./components/toast/toastConfig";
import Toast from "react-native-toast-message";
import { navigationRef } from "./navigation/NavigationService";

SplashScreen.preventAutoHideAsync();
enableScreens();

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    const prepare = async () => {
      try {
        await SplashScreen.preventAutoHideAsync();

        await Font.loadAsync({
          "Poppins-Regular": require("../assets/fonts/Poppins-Regular.ttf"),
          "Poppins-Medium": require("../assets/fonts/Rubik-Medium.ttf"),
          "Poppins-Bold": require("../assets/fonts/Poppins-Bold.ttf"),
          "Poppins-semiBold": require("../assets/fonts/Poppins-SemiBold.ttf"),
          "Poppins-Light": require("../assets/fonts/Poppins-Light.ttf"),
        });

        setAppIsReady(true);
      } catch (e) {
        console.warn("Font loading error:", e);
      }
    };

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <NetworkProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <UserProvider>
            <ProfileConfigProvider>
              <SafeAreaProvider onLayout={onLayoutRootView}>
                <BottomSheetModalProvider>
                  <NavigationContainer ref={navigationRef}>
                    <AppLockProvider navRef={navigationRef}>
                      <RootNavigation />
                    </AppLockProvider>
                    <Toast config={toastConfig} />
                  </NavigationContainer>
                </BottomSheetModalProvider>
              </SafeAreaProvider>
            </ProfileConfigProvider>
          </UserProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </NetworkProvider>
  );
}
