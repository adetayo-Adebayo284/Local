import React from "react";
import { StyleSheet } from "react-native";
import { SafeLayout } from "../components/safelayout/SafeLayout";
import { useNavigation } from "@react-navigation/native";
import UseDoubleBackExit from "../hooks/UseDoubleBackExit";
import ToastMessage from "../components/ToastMessage";
import ThemedCard from "../components/themedui/ThemedCard";
import ThemedText from "../components/themedui/ThemedText";

const PriceTag = () => {
  const navigation = useNavigation();
  UseDoubleBackExit();
  return (
    <SafeLayout>
      <ThemedText>PriceTag Page</ThemedText>
      
    </SafeLayout>
  );
};

export default PriceTag;
