import React from "react";
import { useRoute } from "@react-navigation/native";

import ThemedText from "../../components/themedui/ThemedText";
import NinScrn from "./signId/NinScrn";
import BvnScrn from "./signId/BvnScrn";

const SignIDEntry = () => {
  const route = useRoute();
  const { id } = route.params;

  return (
    <>
      {id === "nin" ? (
        <NinScrn />
      ) : id === "bvn" ? (
        <BvnScrn />
      ) : (
        <ThemedText>Verification type</ThemedText>
      )}
    </>
  );
};

export default SignIDEntry;
