import { View, Text, StyleSheet } from "react-native";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import { useUser } from "../../../context/user/usercontext/UserContext";
import React from "react";
import { spacing } from "../../../utils/responsive/Spacing";

const UserInfos = () => {
  const { userProfile } = useUser();
  return (
    <ThemedCard style={styles.box}>
      <ThemedText>{userProfile.email}</ThemedText>
      <ThemedText>{userProfile.mobile}</ThemedText>
      <ThemedText>{userProfile.mobile?.slice(1)}</ThemedText>
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  box: {
    width: "100%",
    padding: spacing.pH10,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
    borderRadius: 12,
  },
});

export default UserInfos;
