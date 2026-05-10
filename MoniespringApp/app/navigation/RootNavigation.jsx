import React from "react";
import { useUser } from "../context/UserContext";
import StackNavigation from "./StackNavigation";
import AuthStack from "./AuthStack";
import AutoLock from "../screens/settings/loginsettings/AutoLock";
import SplashScreen from "../screens/settings/backgroundthm/SplashScreen";

import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";
import { Platform, Dimensions } from "react-native";

const RootStack = createStackNavigator();
const { width: screenWidth } = Dimensions.get("window");

export default function RootNavigation() {
  const { user, loading } = useUser();
  const isSmallAndroid =
    Platform.OS === "android" &&
    [300, 310, 320, 360].includes(Math.round(screenWidth));

  if (loading) return null;

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <RootStack.Screen name="App" component={StackNavigation} />
          <RootStack.Screen
            name="SplashScreen"
            component={SplashScreen}
            options={{
              headerShown: false,
              gestureEnabled: false,
              cardStyleInterpolator: isSmallAndroid
                ? undefined
                : CardStyleInterpolators.forHorizontalIOS,
              transitionSpec: {
                open: {
                  animation: "timing",
                  config: { duration: 350 },
                },
                close: {
                  animation: "timing",
                  config: { duration: 350 },
                },
              },
            }}
          />

          <RootStack.Screen
            name="AutoLock"
            component={AutoLock}
            options={{
              headerShown: false,
              gestureEnabled: false,
              cardStyleInterpolator: isSmallAndroid
                ? undefined
                : CardStyleInterpolators.forHorizontalIOS,
              transitionSpec: {
                open: {
                  animation: "timing",
                  config: { duration: 350 },
                },
                close: {
                  animation: "timing",
                  config: { duration: 350 },
                },
              },
            }}
          />
        </>
      ) : (
        <RootStack.Screen name="Auth" component={AuthStack} />
      )}
    </RootStack.Navigator>
  );
}
