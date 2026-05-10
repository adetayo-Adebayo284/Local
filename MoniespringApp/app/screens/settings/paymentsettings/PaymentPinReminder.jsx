import { StyleSheet, View } from "react-native";
import { Colors, GlobalStyles } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";
import { spacing } from "../../../utils/responsive/Spacing";
import { useNavigation } from "@react-navigation/native";

import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedGray from "../../../components/themedui/ThemedGray";
import FontSizes from "../../../constants/FontSize";
import Spacer from "../../../components/themedui/Spacer";

import * as Haptics from "expo-haptics";

import {
  ShieldCheckIcon,
  CheckLineIc,
  InfoLineIc,
} from "../../../components/icons/IconsMap";

import React from "react";

const PaymentPinReminder = () => {
  const theme = useThemeColors();
  const navigation = useNavigation();

  const onProceed = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("VerifyLoginPass", {
      navigateTo: "PaymentPinSetup",
      replaceOnSuccess: true,
    });
  };

  const Point = ({ text }) => (
    <View style={styles.pointRow}>
      <View style={styles.pointIcon}>
        <CheckLineIc width={14} height={14} color={Colors.primary} />
      </View>
      <ThemedText style={styles.pointText}>{text}</ThemedText>
    </View>
  );

  return (
    <ThemedScrolled style={GlobalStyles.allContainer}>
      <ThemedView>
        <ThemedCard style={styles.card}>
          <ThemedCard style={styles.illuWrapper}>
            <ThemedCard style={styles.illuCircle}>
              <ShieldCheckIcon size={60} color={theme.white} />
            </ThemedCard>
          </ThemedCard>
          <Spacer height={16} />
          <ThemedText style={styles.title}>
            Secure your wallet with a payment PIN
          </ThemedText>
          <Spacer height={8} />
          <ThemedGray style={styles.subtitle}>
            You’ll use this 4-digit PIN to approve transfers, withdrawals, and
            card payments.
          </ThemedGray>
          <Spacer height={16} />
          <View style={styles.points}>
            <Point text="Prevents unauthorized transactions" />
            <Point text="Required for payments above ₦5,000" />
            <Point text="Change anytime in Settings" />
          </View>
          <Spacer height={18} />
          {/* PIN Preview */}
          <View style={styles.pinRow}>
            {[0, 1, 2, 3].map((i) => (
              <View
                key={i}
                style={[styles.pinDot, { backgroundColor: theme.text }]}
              />
            ))}
          </View>
          <Spacer height={14} />
          {/* Footer Note */}
          <View style={styles.footerNote}>
            <InfoLineIc
              width={14}
              height={14}
              style={{ marginRight: 6 }}
              color={Colors.gray}
            />

            <ThemedGray style={styles.footerText}>
              Your PIN is encrypted and stored securely on-device.
            </ThemedGray>
          </View>
        </ThemedCard>
      </ThemedView>
      <ThemedBtn
        width="100%"
        paddingVertical={14}
        title={"Set up PIN"}
        style={styles.fixedBtn}
        onPress={onProceed}
      />
    </ThemedScrolled>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: 16,
    justifyContent: "center",
    padding: spacing.pV10,
  },

  illuCircle: {
    width: 82,
    height: 82,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 50,
    backgroundColor: Colors.primary,
  },
  illuWrapper: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.tint,
  },

  title: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-semiBold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    lineHeight: 20,
  },

  // Points
  points: {
    gap: 10,
  },
  pointRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  pointIcon: {
    width: 22,
    height: 22,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundColor: "hsl(202, 75.5%, 85%)",
  },
  pointText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    flexShrink: 1,
  },

  pinRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  pinDot: {
    width: 10,
    height: 10,
    borderRadius: 10,
    opacity: 0.9,
  },

  footerNote: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    alignSelf: "flex-start",
  },
  footerIcon: {
    marginRight: 8,
    marginTop: 1,
    width: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  footerText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    textAlignVertical: "center",
  },
  fixedBtn: {
    position: "absolute",
    bottom: 0,
    alignSelf: "center",
  },
});

export default PaymentPinReminder;
