import { View, Platform, Dimensions } from "react-native";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import React from "react";
import Onboarding from "../auth/Onboarding";
import ThemedCard from "../components/themedui/ThemedCard";

import { useThemeColors } from "../context/useThemeColors";
import { StatusBar } from "expo-status-bar";
import FontSizes from "../constants/FontSize";
import Login from "../screens/login/Login";
import SignNum from "../screens/signup/SignNum";
import SignNumOtp from "../screens/signup/SignNumOtp";
import SignIDveri from "../screens/signup/SignIDveri";
import SignIDEntry from "../screens/signup/SignIDEntry";
import SignEm from "../screens/signup/SignEm";
import SignPasscode from "../screens/signup/SignPasscode";
import PassEntry from "../screens/login/PassEntry";
import SignEmVerify from "../screens/signup/SignEmVerify";
import SignAddress from "../screens/signup/SignAddress";
import LeftAr from "../components/icons/LeftAr";
import SignOccupatn from "../screens/signup/SignOccupatn";
import SignComplete from "../screens/signup/SignComplete";

import NationPoli from "../screens/signup/NationPoli";

const Stack = createStackNavigator();

const AuthStack = () => {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = Dimensions.get("window");

  const isSmallAndroid =
    Platform.OS === "android" &&
    [300, 310, 320, 360].includes(Math.round(screenWidth));
  const loading = false;

  if (loading) {
    return <View style={{ flex: 1, backgroundColor: theme.bgSecondary }} />;
  }

  return (
    <>
      <StatusBar value="auto" />
      <ThemedCard
        style={{
          flex: 1,
          backgroundColor: theme.bgPrimary,
          paddingTop: Platform.OS === "android" ? 0 : 0,
        }}
      >
        <Stack.Navigator
          screenOptions={{
            gestureEnabled: Platform.OS === "ios",
            cardStyleInterpolator: isSmallAndroid
              ? undefined
              : CardStyleInterpolators.forHorizontalIOS,
            transitionSpec: {
              open: {
                animation: "timing",
                config: {
                  duration: 350,
                },
              },
              close: {
                animation: "timing",
                config: {
                  duration: 350,
                },
              },
            },
            cardStyle: { backgroundColor: theme.bgPrimary },
            headerStyle: {
              elevation: 0,
              shadowColor: "transparent",
              borderBottomWidth: 0,
              backgroundColor: theme.bgPrimary,
            },
            headerTitleStyle: {
              color: theme.text,
              fontFamily: "Poppins-Regular",
              fontSize: FontSizes.md,
            },

            headerTintColor: theme.text,
            headerBackImage: () => (
              <View style={{ paddingTop: insets.top + 25 }}>
                <LeftAr size={24} color={theme.text} />
              </View>
            ),
          }}
        >
          <Stack.Screen
            name="Onboarding"
            component={Onboarding}
            options={{ headerShown: false }}
          />
          {/* ENTER PASSCODE TO LOGIN */}
          <Stack.Screen
            name="PassEntry"
            component={PassEntry}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: Platform.OS === "ios",

              title: "",
            }}
          />

          {/* LOGIN */}
          <Stack.Screen
            name="Login"
            component={Login}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: Platform.OS === "ios",

              title: "",
            }}
          />

          {/* SIGNUP NUMBER */}
          <Stack.Screen
            name="SignNum"
            component={SignNum}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: Platform.OS === "ios",

              title: "",
            }}
          />
          {/* SIGNUP NUMBER OTP */}
          <Stack.Screen
            name="SignNumOtp"
            component={SignNumOtp}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: Platform.OS === "ios",

              title: "",
            }}
          />
          {/* SIGNUP ID VERIFICATION */}
          <Stack.Screen
            name="SignIDveri"
            component={SignIDveri}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* SIGNUP ID ENTRY  */}
          <Stack.Screen
            name="SignIDEntry"
            component={SignIDEntry}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />

          {/* ENTER NEW EMAIL */}
          <Stack.Screen
            name="SignEm"
            component={SignEm}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* VERIFY EMAIL */}
          <Stack.Screen
            name="SignEmVerify"
            component={SignEmVerify}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* ENTER ADDRESS & LOCATION*/}
          <Stack.Screen
            name="SignAddress"
            component={SignAddress}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* OCCUPATION AND SOURCE OF INCOME*/}
          <Stack.Screen
            name="SignOccupatn"
            component={SignOccupatn}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* NATIONALITY AND POLITICAL*/}
          <Stack.Screen
            name="NationPoli"
            component={NationPoli}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* SET PASSCODE */}
          <Stack.Screen
            name="SignPasscode"
            component={SignPasscode}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,

              title: "",
            }}
          />
          {/* SET PASSCODE */}
          <Stack.Screen
            name="SignComplete"
            component={SignComplete}
            options={{
              headerStatusBarHeight: 0,
              gestureEnabled: false,
              headerLeft: () => null,
              title: "",
            }}
          />
        </Stack.Navigator>
      </ThemedCard>
    </>
  );
};

export default AuthStack;
