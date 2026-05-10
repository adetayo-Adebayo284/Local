import React, { useContext } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../pages/HomeScreen";
import GiftScreen from "../pages/GiftScreen";
import LoanScreen from "../pages/loan/LoanScreen";
import PriceTag from "../pages/PriceTag";
import MeScreen from "../pages/MeScreen";
import { Image } from "react-native";
import HeaderLayout from "../components/safelayout/HeaderLayout";
import { useThemeColors } from "../context/useThemeColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Tab = createBottomTabNavigator();

const TabNavigation = () => {
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStatusBarHeight: 0,
        contentStyle: { flex: 1 },
        tabBarActiveTintColor: theme.constColor,
        tabBarInactiveTintColor: "#9e98b3",
        tabBarStyle: {
          borderTopWidth: 0,
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 0,
          shadowColor: "transparent",
          shadowOpacity: 0,
          shadowOffset: {
            width: 0,
            height: 0,
          },
          shadowRadius: 0,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 5,
          height: 60 + insets.bottom,
          backgroundColor: theme.bgSecondary,
          zIndex: 100,
        },

        tabBarItemStyle: {
          paddingBottom: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 0,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("../../assets/images/tab-icons/hf.png")
                  : require("../../assets/images/tab-icons/hl.png")
              }
              style={{ width: 25, height: 25 }}
              resizeMode="contain"
            />
          ),
        }}
      />

      <Tab.Screen
        name="Loan"
        component={LoanScreen}
        options={{
          header: () => {
            return <HeaderLayout title="Loan" />;
          },
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("../../assets/images/tab-icons/lf.png")
                  : require("../../assets/images/tab-icons/ll.png")
              }
              style={{ width: 25, height: 25 }}
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen
        name="Gift"
        component={GiftScreen}
        options={{
          header: () => {
            return <HeaderLayout title="Gift" />;
          },
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("../../assets/images/tab-icons/gf.png")
                  : require("../../assets/images/tab-icons/gl.png")
              }
              style={{ width: 25, height: 25 }}
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen
        name="Pricetag"
        component={PriceTag}
        options={{
          header: () => {
            return <HeaderLayout title="Pricetag" />;
          },
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("../../assets/images/tab-icons/pf.png")
                  : require("../../assets/images/tab-icons/pl.png")
              }
              style={{ width: 25, height: 25 }}
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen
        name="Me"
        component={MeScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("../../assets/images/tab-icons/uf.png")
                  : require("../../assets/images/tab-icons/ul.png")
              }
              style={{ width: 25, height: 25 }}
              resizeMode="contain"
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigation;
