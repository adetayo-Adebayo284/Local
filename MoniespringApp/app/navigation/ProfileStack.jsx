import { View, Platform, Dimensions } from "react-native";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";

import { StatusBar } from "expo-status-bar";
import LeftAr from "../components/icons/LeftAr";
import ThemedIcons from "../components/themedui/ThemedIcons";
import ThemedView from "../components/themedui/ThemedView";
import React from "react";
import { useThemeColors } from "../context/useThemeColors";
import FontSizes from "../constants/FontSize";
import UserProfile from "../screens/home/profile/UserProfile";

const Stack = createStackNavigator();

const ProfileStack = () => {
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
            name="UserProfile"
            component={UserProfile}
            options={{
              title: "My Profile",
            }}
          />
        </Stack.Navigator>
      </ThemedView>
    </>
  );
};

export default ProfileStack;
