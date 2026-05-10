import { View, Platform, Dimensions } from "react-native";
import TabNavigation from "./TabNavigation";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";

import { Colors } from "../constants/Colors";

import { useThemeColors } from "../context/useThemeColors";
import { settingsScreens } from "./SettingsStack";
import { profileScreens } from "./ProfileStack";
import { HomeScreens } from "./HomeScreenStack";
import { authScreenStack } from "./AuthStack";
import { useUser } from "../context/user/usercontext/UserContext";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FontSizes from "../constants/FontSize";
import ThemedView from "../components/themedui/ThemedView";
import BackWithKeyboardDismiss from "../utils/BackWithKeyboardDismiss";
import SplashScreen from "../screens/settings/backgroundthm/SplashScreen";
import useOnboardingStatus from "../auth/hooks/useOnboardingStatus";
import Onboarding from "../auth/screen/Onboarding";
import GlobalScreen from "../screens/GlobalScreen";
import { useAppLockStatus } from "../screens/settings/context/AppLockContext";
import AutoLock from "../screens/settings/loginsettings/AutoLock";
import SessionLoginScrn from "../auth/sessions/SessionLoginScrn";
import AppStatusBar from "./appStatusbar";
import LoaderScrn from "../components/loader/LoaderScrn";
import BottomSheetModalScreen from "../components/customBottmSheet/BottomSheetModalScreen";
import SessionOtp from "../auth/sessions/SessionOtp";
import PaymentSummarySheet from "../components/modal/paymentmodal/screens/PaymentSummarySheet";
import PaymentPinSheet from "../components/modal/paymentpin/PaymentPinSheet";
import VerifyLoginPass from "../screens/settings/loginsettings/VerifyLoginPass";
import VerifyEmailSubmitScrn from "../screens/home/profile/chgemail/VerifyEmailSubmitScrn";
import { modalStack } from "./ModalStack";

const Stack = createStackNavigator();

const LAST_LOGIN_INPUT_KEY = "lastLoginInput";

export default function StackNavigation() {
  const theme = useThemeColors();
  const isDark = theme?.mode === "dark" || theme?.bgPrimaryDark;

  const { user, loading: userLoading } = useUser();
  const { loading: lockLoading, shouldLock } = useAppLockStatus();

  try {
  } catch (e) {}

  const { hasSeenOnboarding, loading: onboardingLoading } =
    useOnboardingStatus();

  // Load last-login input early so we can inject it as `initialParams`
  const [savedLoginPrefill, setSavedLoginPrefill] = useState("");
  const [prefillLoading, setPrefillLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(LAST_LOGIN_INPUT_KEY)
      .then((v) => {
        if (!mounted) return;
        setSavedLoginPrefill(v || "");
      })
      .catch((e) => {
        console.warn("Failed reading last login input", e);
      })
      .finally(() => {
        if (mounted) setPrefillLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (userLoading || onboardingLoading || prefillLoading) {
    return <SplashScreen />;
  }

  // Determine the starting screen
  let initialRoute = "Onboarding";
  if (shouldLock) initialRoute = "AutoLock";
  else if (hasSeenOnboarding && !user) initialRoute = "Tabs";
  else if (user) initialRoute = "Tabs";

  return (
    <>
      <AppStatusBar />
      <ThemedView style={{ flex: 1, paddingTop: 0 }}>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{
            gestureEnabled: Platform.OS === "ios",
            animation: "slide_from_right",
            cardOverlayEnabled: true,
            cardStyle: { backgroundColor: theme.bgPrimary },

            headerTitleStyle: {
              color: theme.text,
              fontFamily: "Poppins-Regular",
              fontSize: FontSizes.sm,
              marginLeft: -10,
            },
            headerTintColor: theme.text,
            headerStyle: {
              elevation: 0,
              shadowColor: "transparent",
              borderBottomWidth: 0,
              backgroundColor: theme.bgSecondary,
              height: 80,
            },
            headerBackImage: () => <BackWithKeyboardDismiss />,
          }}
        >
          {/* Onboarding & Auth screens */}
          <Stack.Screen
            name="Onboarding"
            component={Onboarding}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SplashNoAnim"
            component={SplashScreen}
            options={{
              headerShown: false,
              // for @react-navigation/stack
              animationEnabled: false,
              animation: "none",
              gestureEnabled: false,
              // for native-stack use: animation: 'none'
            }}
          />
          <Stack.Screen
            name="AutoLock"
            component={AutoLock}
            options={{ headerShown: false, title: "" }}
          />
          <Stack.Group
            screenOptions={{
              headerBackImage: () => <BackWithKeyboardDismiss />,
              headerStyle: {
                backgroundColor: theme.bgPrimary,
                elevation: 0,
                shadowOpacity: 0,
                borderBottomWidth: 0,
              },
            }}
          >
            {authScreenStack
              .filter((s) => s.name !== "Onboarding")
              .map(({ name, component, options }) => (
                <Stack.Screen
                  key={name}
                  name={name}
                  component={component}
                  options={options}
                  initialParams={
                    name === "Login"
                      ? { phonePrefill: savedLoginPrefill }
                      : undefined
                  }
                />
              ))}
          </Stack.Group>

          {/* Main Tabs */}
          <Stack.Screen
            name="Tabs"
            component={TabNavigation}
            options={{ headerShown: false }}
          />

          {/* Main app groups */}
          <Stack.Group>
            {HomeScreens.map(({ name, component, options }) => (
              <Stack.Screen
                key={name}
                name={name}
                component={component}
                options={options}
              />
            ))}
          </Stack.Group>

          <Stack.Screen
            name="GlobalScreen"
            component={GlobalScreen}
            options={{ headerShown: false }}
          />

          <Stack.Group>
            {settingsScreens.map(({ name, component, options }) => (
              <Stack.Screen
                key={name}
                name={name}
                component={component}
                options={options}
              />
            ))}
          </Stack.Group>

          <Stack.Group>
            {profileScreens.map(({ name, component, options }) => (
              <Stack.Screen
                key={name}
                name={name}
                component={component}
                options={options}
              />
            ))}
          </Stack.Group>

          <Stack.Group screenOptions={modalStack}>
            <Stack.Screen
              name="SessionLoginScrn"
              component={SessionLoginScrn}
              options={{ headerShown: false, gestureEnabled: true }}
            />
            <Stack.Screen
              name="SessionOtp"
              component={SessionOtp}
              options={{ headerShown: true, gestureEnabled: true }}
            />
            <Stack.Screen
              name="LoaderScrn"
              component={LoaderScrn}
              options={{ cardOverlayEnabled: false }}
            />
            <Stack.Screen
              name="VerifyLoginPass"
              component={VerifyLoginPass}
              options={{ headerShown: true, gestureEnabled: true }}
            />
            <Stack.Screen
              name="VerifyEmailSubmitScrn"
              component={VerifyEmailSubmitScrn}
              options={{ gestureEnabled: false }}
            />
          
            <Stack.Screen
              name="BottomSheetModalScreen"
              component={BottomSheetModalScreen}
            />
            <Stack.Screen
              name="PaymentSummarySheet"
              component={PaymentSummarySheet}
            />
            <Stack.Screen name="PaymentPinSheet" component={PaymentPinSheet} />
          </Stack.Group>
        </Stack.Navigator>
      </ThemedView>
    </>
  );
}
