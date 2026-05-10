import { StyleSheet } from "react-native";
import React, { useContext, useEffect, useState } from "react";
import ThemeOptBtn from "../components/ThemeOptBtn";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedText from "../../../components/themedui/ThemedText";
import Toast from "react-native-toast-message";

import Spacer from "../../../components/themedui/Spacer";
import FontSizes from "../../../constants/FontSize";
import { useThemeColors } from "../../../context/useThemeColors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useUser } from "../../../context/user/usercontext/UserContext";

const AutoLockOpt = () => {
  const theme = useThemeColors();
  const { user } = useUser(); // current user
  const lockKey = user ? `autolock_opt_${user.$id}` : "autolock_opt_guest";

  const [activeOpt, setActiveOpt] = useState("");

  useEffect(() => {
    AsyncStorage.getItem(lockKey).then((opt) => {
      if (!opt) {
        AsyncStorage.setItem(lockKey, "none");
        setActiveOpt("none");
      } else {
        setActiveOpt(opt);
      }
    });
  }, [lockKey]);

  const handleSelect = async (option) => {
    setActiveOpt(option);
    await AsyncStorage.setItem(lockKey, option);
    Toast.show({
      type: "customToast",
      text1: "Auto-lock setting updated",
    });
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={[styles.title, { color: theme.text }]}>
        Choose When to Lock the App
      </ThemedText>
      <Spacer height={20} />

      <ThemeOptBtn
        title="No Auto-Logout"
        description="No need to verify your identity when reopening the app"
        onPress={() => handleSelect("none")}
        isActive={activeOpt === "none"}
      />
      <ThemeOptBtn
        title="Everytime"
        description="Every time you leave the app, you must verify your identity"
        onPress={() => handleSelect("everytime")}
        isActive={activeOpt === "everytime"}
      />
      <ThemeOptBtn
        title="After 30 min"
        description="Away for 30 min? Verify again when you return"
        onPress={() => handleSelect("30min")}
        isActive={activeOpt === "30min"}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default AutoLockOpt;
