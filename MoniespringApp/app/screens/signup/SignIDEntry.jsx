import { View, Text } from "react-native";
import React from "react";
import { useRoute } from "@react-navigation/native";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedText from "../../components/themedui/ThemedText";
import Nin from "./signId/Nin";
import Bvn from "./signId/Bvn";

const SignIDEntry = () => {
  const route = useRoute();
  const { id } = route.params;

  return (
    <>
      {id === "nin" ? (
        <Nin />
      ) : id === "bvn" ? (
        <Bvn />
      ) : (
        <ThemedText>Unknown verification type</ThemedText>
      )}
    </>
  );
};

export default SignIDEntry;
