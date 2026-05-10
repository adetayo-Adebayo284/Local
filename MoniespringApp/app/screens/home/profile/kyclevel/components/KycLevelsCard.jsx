import React from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { spacing } from "../../../../../utils/responsive/Spacing";
import { useUser } from "../../../../../context/user/usercontext/UserContext";
import { useIdentity } from "../../../../../context/user/hooks/useIdentity";
import { Colors } from "../../../../../constants/Colors";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import FontSizes from "../../../../../constants/FontSize";

export default function KycLevelsCard() {
  const { tierImage } = useUser();
  const identityResult = useIdentity();
  const trueIdentity = identityResult?.trueIdentity || {};

  const fullName =
    identityResult?.fullName ||
    [trueIdentity.first_name, trueIdentity.middle_name, trueIdentity.surname]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    identityResult?.displayName ||
    null;

  return (
    <View style={styles.wrapper}>
      {/* Image overlaps half outside the card */}
      <View style={styles.imageWrapper}>
        <Image source={tierImage} style={styles.icon} resizeMode="contain" />
      </View>

  
      <ThemedCard style={[styles.card, { backgroundColor: Colors.primary }]}>
        <View style={styles.content}>
          <Text style={styles.title}>{fullName || "—"}</Text>
          <Text style={styles.subtitle}>
            The higher your account tier, the higher your transaction limit
          </Text>
          <Pressable style={styles.feeContainer}
          onPress={""}
          >
            <Text style={styles.feeText}>View Account Information</Text>
          </Pressable>
        </View>
      </ThemedCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    marginTop: 40,
  },
  imageWrapper: {
    position: "absolute",
    top: -50,
    zIndex: 1,

    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    width: 60,
    height: 60,
  },
  card: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: spacing.pH20,
    paddingHorizontal: spacing.pH10,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: Colors.white,
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Semi",
    textAlign: "center",
    flexWrap: "wrap",
  },
  subtitle: {
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
    marginTop: 6,
    textAlign: "center",
    flexWrap: "wrap",
  },
  feeContainer: {
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  feeText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "500",
  },
});
