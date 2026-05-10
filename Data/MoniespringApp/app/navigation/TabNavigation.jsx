import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../pages/homescreen/screens/HomeScreen";
import GiftScreen from "../pages/giftscreen/screen/GiftScreen";
import LoanScreen from "../pages/loan/LoanScreen";
import CardScreen from "../pages/card/CardScreen";
import MeScreen from "../pages/Me/screens/MeScreen";
import HeaderLayout from "../components/safelayout/HeaderLayout";
import { useThemeColors } from "../context/useThemeColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../constants/Colors";
import {
  HomeIn,
  HomeOut,
  GiftIn,
  GiftOut,
  LoanIn,
  LoanOut,
  CardIn,
  CardOut,
  MeIn,
  MeOut,
} from "../components/icons/tabicons/Tabicons";
import FontSizes from "../constants/FontSize";
import { PaymentPinInitializer } from "../components/modal/paymentmodal/utils/PaymentPinInitializer";
const Tab = createBottomTabNavigator();

const TabNavigation = () => {
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();

  return (
<> 
   <PaymentPinInitializer />
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: theme.constColor,
        tabBarInactiveTintColor: "#9e98b3",
        tabBarStyle: {
          borderTopWidth: 0,
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 3,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowOffset: {
            width: 0,
            height: 0,
          },

          shadowRadius: 3,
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
          fontSize: FontSizes.xs,
          fontFamily: "Poppins-Regular",
          marginBottom: 0,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) =>
            focused ? (
              <HomeIn width={22} height={22} />
            ) : (
              <HomeOut width={22} height={22} />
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
          tabBarIcon: ({ focused }) => (focused ? <LoanIn /> : <LoanOut />),
        }}
      />
      <Tab.Screen
        name="Gift"
        component={GiftScreen}
        options={{
          header: () => {
            return (
              <HeaderLayout
                title="Gift"
                backgroundColor={"hsl(202, 75.5%, 70%)"}
              />
            );
          },
          tabBarIcon: ({ focused }) => (focused ? <GiftIn /> : <GiftOut />),
        }}
      />
      <Tab.Screen
        name="Card"
        component={CardScreen}
        options={{
          header: () => {
            return <HeaderLayout title="Card" />;
          },
          tabBarIcon: ({ focused }) =>
            focused ? (
              <CardIn width={22} height={22} />
            ) : (
              <CardOut width={22} height={22} />
            ),
        }}
      />
      <Tab.Screen
        name="Me"
        component={MeScreen}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) =>
            focused ? (
              <MeIn width={22} height={22} />
            ) : (
              <MeOut width={22} height={22} />
            ),
        }}
      />
    </Tab.Navigator>
  </>
);
};

export default TabNavigation;
