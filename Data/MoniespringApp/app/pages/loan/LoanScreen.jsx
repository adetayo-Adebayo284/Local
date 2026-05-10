import React, { useState, useCallback } from "react";
import { StyleSheet } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SafeLayout } from "../../components/safelayout/SafeLayout";
import UseDoubleBackExit from "../../hooks/UseDoubleBackExit";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../constants/Colors";
import LoanIntro from "./LoanIntro";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import { useUser } from "../../context/user/usercontext/UserContext";

import { useIdentity } from "../../context/user/hooks/useIdentity";
const LoanScreen = () => {
  const theme = useThemeColors();
  UseDoubleBackExit();
  const [refreshing, setRefreshing] = useState(false);

  const insets = useSafeAreaInsets();
  const refreshOffset = -20 + insets.top;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error("Refresh error", error);
    } finally {
      setRefreshing(false);
    }
  }, []);


  // ---- identity usage ----
  const identityResult = useIdentity(); // could contain trueIdentity or merged, plus helpers
  // Accept either shape: trueIdentity (your change) or merged (original)
  const trueIdentity = identityResult?.trueIdentity || {};

  const fullName =
    identityResult?.fullName ||
    [trueIdentity.first_name, trueIdentity.middle_name, trueIdentity.surname]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    identityResult?.displayName ||
    null;

  const phone =
    identityResult?.phone ||
    trueIdentity?.phone ||
    identityResult?.userProfile?.mobile ||
    null;

  const firstName = trueIdentity?.first_name || "";
  const middleName = trueIdentity?.middle_name || "";
  const surname = trueIdentity?.surname || "";

  const { tier, tierLabel, user } = useUser();

  console.log("[LoanScreen] identity + tier:", {
    fullName,
    phone,
    firstName,
    middleName,
    surname,
    tier,
    tierLabel,
    user_nin_field: user?.nin ?? null,
    user_bvn_field: user?.bvn ?? null,
  });

  return (
    <ThemedScrolled
      style={[GlobalStyles.allContainer, { backgroundColor: theme.bgPrimary }]}
      enableRefresh={true}
      refreshing={refreshing}
      onRefresh={onRefresh}
      refreshOffset={refreshOffset}
    >
      <LoanIntro />

      <ThemedText style={styles.label}>Tier:</ThemedText>
      <ThemedText style={styles.value}>{tier || "—"}</ThemedText>
      {/* Display identity values for confirmation */}
      <ThemedText style={styles.label}>Full name:</ThemedText>
      <ThemedText style={styles.value}>{fullName || "—"}</ThemedText>

      <ThemedText style={styles.label}>Phone / Number:</ThemedText>
      <ThemedText style={styles.value}>{phone || "—"}</ThemedText>

      <ThemedText style={styles.label}>First name:</ThemedText>
      <ThemedText style={styles.value}>{firstName || "—"}</ThemedText>

      <ThemedText style={styles.label}>Middle name:</ThemedText>
      <ThemedText style={styles.value}>{middleName || "—"}</ThemedText>

      <ThemedText style={styles.label}>Surname:</ThemedText>
      <ThemedText style={styles.value}>{surname || "—"}</ThemedText>
    </ThemedScrolled>
  );
};

const styles = StyleSheet.create({
  label: {
    marginTop: 12,
    marginHorizontal: 16,
    fontSize: 12,
    // style per your ThemedText conventions (adjust as needed)
  },
  value: {
    marginTop: 4,
    marginHorizontal: 16,
    fontSize: 16,
    // style per your ThemedText conventions (adjust as needed)
  },
});

export default LoanScreen;
