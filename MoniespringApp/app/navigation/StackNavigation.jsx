import { View, Platform, Dimensions } from "react-native";
import TabNavigation from "./TabNavigation";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { useThemeColors } from "../context/useThemeColors";
import FontSizes from "../constants/FontSize";
import ThemedView from "../components/themedui/ThemedView";
import React from "react";
import LeftAr from "../components/icons/LeftAr";
import HistoryIc from "../components/icons/HistoryIc";
import SettingsStack from "./SettingsStack";
import ProfileStack from "./ProfileStack";
import HomeMore from "../screens/home/moreservice/HomeMore";
import Airtime from "../screens/home/homeservice/airtime/Airtime";
import Data from "../screens/home/homeservice/data/Data";
import UssdCodes from "../screens/home/homeservice/airtime/UssdCodes";
import ThemeOpt from "../screens/settings/backgroundthm/ThemeOpt";
import TestingScreen from "../screens/TestingScreen";

const Stack = createStackNavigator();

const StackNavigation = () => {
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
                  duration: 300,
                },
              },
              close: {
                animation: "timing",
                config: {
                  duration: 300,
                },
              },
            },
            gestureEnabled: Platform.OS === "ios",
            cardOverlayEnabled: true,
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
            /*    headerStatusBarHeight: 35, */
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
          {/* TABS  */}
          <Stack.Screen
            name="Tabs"
            component={TabNavigation}
            options={{ headerShown: false }}
          />
          {/* SETTINGS STACK */}
          <Stack.Screen
            name="SettingsStack"
            component={SettingsStack}
            options={{ headerShown: false }}
          />
          {/* PROFILE STACK */}
          <Stack.Screen
            name="ProfileStack"
            component={ProfileStack}
            options={{ headerShown: false }}
          />

          {/* AIRTIME */}
          <Stack.Screen
            name="Airtime"
            component={Airtime}
            options={{
              headerRight: () => (
                <View style={{ marginRight: 20 }}>
                  <HistoryIc size={20} strokeWidth={0} color={theme.text} />
                </View>
              ),
            }}
          />
          {/* DATA */}
          <Stack.Screen
            name="Data"
            component={Data}
            options={{
              headerRight: () => (
                <View style={{ marginRight: 20 }}>
                  <HistoryIc size={20} strokeWidth={0} color={theme.text} />
                </View>
              ),
            }}
          />
          <Stack.Screen
            name="HomeMore"
            component={HomeMore}
            options={{
              title: "More Services",
            }}
          />
          <Stack.Screen
            name="ThemeOpt"
            component={ThemeOpt}
            options={{
              title: "Themes",
            }}
          />
          <Stack.Screen
            name="UssdCodes"
            component={UssdCodes}
            options={{
              title: "USSD codes",
            }}
          />
          <Stack.Screen
            name="TestingScreen"
            component={TestingScreen}
            options={{
              title: "Test screen",
            }}
          />
        </Stack.Navigator>
      </ThemedView>
    </>
  );
};

export default StackNavigation;
