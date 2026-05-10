import { View, Platform, Dimensions } from "react-native";
import TabNavigation from "./TabNavigation";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";

import { StatusBar } from "expo-status-bar";
import ThemedIcons from "../components/themedui/ThemedIcons";
import ThemedView from "../components/themedui/ThemedView";
import React from "react";
import ThemeOpt from "../screens/settings/backgroundthm/ThemeOpt";
import Setting from "../screens/settings/Setting";
import AutoLockOpt from "../screens/settings/loginsettings/AutoLockOpt";
import Logmenu from "../screens/settings/loginsettings/Logmenu";
import PaymentSet from "../screens/settings/paymentsettings/PaymentSet";
import Paymenu from "../screens/settings/paymentsettings/Paymenu";
import SmsAlertSub from "../screens/settings/sms alert/SmsAlertSub";
import PaymentSucess from "../screens/settings/paymentsettings/PaymentSucess";
import VerifyLoginPass from "../screens/settings/paymentsettings/VerifyLoginPass";
import PaymentPinSetup from "../screens/settings/paymentsettings/PaymentPinSetup";
import { useThemeColors } from "../context/useThemeColors";
import FontSizes from "../constants/FontSize";
import LeftAr from "../components/icons/LeftAr";

const Stack = createStackNavigator();

const SettingsStack = () => {
  const theme = useThemeColors();

  const { width: screenWidth } = Dimensions.get("window");

  const isSmallAndroid =
    Platform.OS === "android" &&
    [300, 310, 320, 360].includes(Math.round(screenWidth));

  return (
    <>
      <StatusBar value="auto" />
      <ThemedView
        style={{
          flex: 1,
          paddingTop: Platform.OS === "android" ? 0 : 0,
        }}
      >
        <Stack.Navigator
          screenOptions={{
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
            gestureEnabled: Platform.OS === "ios",
            cardStyle: { backgroundColor: theme.bgPrimary },
            headerTitleStyle: {
              color: theme.text,
              fontFamily: "Poppins-Regular",
              fontSize: FontSizes.md,
            },
            headerTintColor: theme.text,
            headerStyle: {
              elevation: 0,
              shadowColor: "transparent",
              borderBottomWidth: 0,
              backgroundColor: theme.bgSecondary,
            },
            headerBackImage: () => (
              <View style={{ marginBottom: 3 }}>
                {
                  <LeftAr
                    size={24}
                    color={theme.text}
                    style={{ marginLeft: 10, marginTop: 5 }}
                  />
                }
              </View>
            ),
          }}
        >
          <Stack.Screen
            name="SettingsHome"
            component={TabNavigation}
            options={{ headerShown: false }}
          />

          {/* ThEMEOPTIONS */}

          <Stack.Screen
            name="ThemeOpt"
            component={ThemeOpt}
            options={{
              title: "App Appearance",
            }}
          />
          {/* LOGIN SETTINGS */}

          <Stack.Screen
            name="Logmenu"
            component={Logmenu}
            options={{
              title: "Login Settings",
            }}
          />
          {/* AUTOLOCK */}

          {/* AUTOLOCK  OPTIONS*/}

          <Stack.Screen
            name="AutoLockOpt"
            component={AutoLockOpt}
            options={{
              title: "Auto-logout Setting",
            }}
          />
          {/* AUTOLOCK  OPTIONS*/}

          <Stack.Screen
            name="Paymenu"
            component={Paymenu}
            options={{
              title: "Payment Setting",
            }}
          />
          {/* SMS SUB*/}

          <Stack.Screen
            name="SmsAlertSub"
            component={SmsAlertSub}
            options={{
              title: "Payment Setting",
            }}
          />
          {/* Verify Login Password*/}

          <Stack.Screen
            name="VerifyLoginPass"
            component={VerifyLoginPass}
            options={{
              title: "",
            }}
          />
          {/* Setup payment pin*/}

          <Stack.Screen
            name="PaymentPinSetup"
            component={PaymentPinSetup}
            options={{
              title: "",
            }}
          />
          {/* Setup payment pin*/}

          <Stack.Screen
            name="PaymentSucess"
            component={PaymentSucess}
            options={{
              title: "",
            }}
          />

          <Stack.Screen
            name="Setting"
            component={Setting}
            options={{
              title: "Settings",
            }}
          />
        </Stack.Navigator>
      </ThemedView>
    </>
  );
};

export default SettingsStack;
