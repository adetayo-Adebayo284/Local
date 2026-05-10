import React from "react";
import { Pressable, Text } from "react-native";
import AddMoneyScrn from "../components/modal/paymentmodal/screens/AddMoneyScrn";

const GlobalScreenRoutes = (theme) => ({
  AddMoneyScrn: {
    title: "Add Money",
    Component: AddMoneyScrn,

    // header icon example
    showHeaderIcon: true,
    headerRight: ({ navigation }) => (
      <Pressable onPress={() => alert("Header pressed!")}>
        <Text style={{ color: theme.constColor }}>+</Text>
      </Pressable>
    ),

    // ThemedScrolled props
    bgS: true,
    extraBottom: 40,
    enableRefresh: true,
    onRefresh: () => console.log("Refreshing..."),
  },
});

export default GlobalScreenRoutes;
