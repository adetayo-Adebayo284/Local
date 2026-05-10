import "react-native-get-random-values";
import React, { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { enableScreens } from "react-native-screens";
import { ThemeProvider } from "./context/ThemeContext";
import { UserProvider } from "./context/user/usercontext/UserContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { NetworkProvider } from "./context/network/NetworkProvider";
import SessionLogoutModal from "./auth/sessions/SessionLogoutModal";
import {
  AppLockProvider,
  useAppLockStatus,
} from "./screens/settings/context/AppLockContext";

import { toastConfig } from "./components/toast/toastConfig";
import Toast from "react-native-toast-message";
import { navigationRef } from "./navigation/NavigationService";
import StackNavigation from "./navigation/StackNavigation";
import PaymentStore from "./Redux/store/PaymentStore";
import { Provider } from "react-redux";
import { PaymentPinProvider } from "./components/modal/paymentpin/context/PaymentPinContext";
import { EyeVisibilityProvider } from "./components/eyeToggle/context/eyeToggleContext";
import * as SplashScreen from "expo-splash-screen";
import * as Font from "expo-font";
import { useUser } from "./context/user/usercontext/UserContext";
import SessionWatcherMount from "./auth/sessions/components/SessionWatcherMount";

enableScreens();

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [assetsReady, setAssetsReady] = useState(false);
  const [navVisible, setNavVisible] = useState(false);

  // Load fonts / static assets
  useEffect(() => {
    let mounted = true;
    const prepare = async () => {
      try {
        await Font.loadAsync({
          "Poppins-Regular": require("../assets/fonts/Poppins-Regular.ttf"),
          "Poppins-Medium": require("../assets/fonts/Rubik-Medium.ttf"),
          "Poppins-Bold": require("../assets/fonts/Poppins-Bold.ttf"),
          "Poppins-semiBold": require("../assets/fonts/Poppins-SemiBold.ttf"),
          "Poppins-Light": require("../assets/fonts/Poppins-Light.ttf"),
        });
      } catch (e) {
        console.warn("Font loading error:", e);
      } finally {
        if (mounted) setAssetsReady(true);
      }
    };
    prepare();
    return () => {
      mounted = false;
    };
  }, []);


  return (
    <NetworkProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <Provider store={PaymentStore}>
            <UserProvider>
              <PaymentPinProvider>
                <SafeAreaProvider>
                  <AppLockProvider navRef={navigationRef}>
                    <AppStartupWrapper
                      assetsReady={assetsReady}
                      navVisible={navVisible}
                      setNavVisible={setNavVisible}
                    >
                      <EyeVisibilityProvider initialGlobal={true}>
                        {navVisible ? (
                          <NavigationContainer ref={navigationRef}>
                            <StackNavigation />
                          </NavigationContainer>
                        ) : null}
                        <Toast config={toastConfig} />
                        <SessionLogoutModal />
                      </EyeVisibilityProvider>
                    </AppStartupWrapper>
                  </AppLockProvider>
                </SafeAreaProvider>
              </PaymentPinProvider>
            </UserProvider>
          </Provider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </NetworkProvider>
  );
}

function AppStartupWrapper({
  assetsReady,
  children,
  navVisible,
  setNavVisible,
}) {
  const { ready: userReady, user } = useUser();
  const { loading: appLockLoading } = useAppLockStatus();
  const appLockReady = appLockLoading === false;

  useEffect(() => {
    let mounted = true;
    let safetyTimer = null;
    let alreadyHidden = false;

    const hideSplashAndShowNav = async () => {
      if (alreadyHidden) return;
      alreadyHidden = true;
      try {
        await SplashScreen.hideAsync();
      } catch (e) {
        console.warn("SplashScreen.hideAsync() failed:", e);
      } finally {
        if (!mounted) return;
        setNavVisible(true);
      }
    };

    const tryShow = async () => {
      if (assetsReady && userReady && appLockReady && !navVisible) {
        await hideSplashAndShowNav();
      }
    };

    tryShow();

    safetyTimer = setTimeout(() => {
      if (!navVisible && mounted) {
        console.warn(
          "AppStartupWrapper: safety timeout reached — forcing splash hide"
        );
        hideSplashAndShowNav();
      }
    }, 8000);

    return () => {
      mounted = false;
      clearTimeout(safetyTimer);
    };
  }, [assetsReady, userReady, appLockReady, navVisible, setNavVisible]);

  return (
    <>
      {children}
      {navVisible && user ? <SessionWatcherMount /> : null}
    </>
  );
}
