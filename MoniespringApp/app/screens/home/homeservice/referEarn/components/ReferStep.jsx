import React from "react";
import { View, Text, Image } from "react-native";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import ThemedText from "../../../../../components/themedui/ThemedText";
import { Colors } from "../../../../../constants/Colors";
import AmountHeader from "../../../../../components/amountbox/AmountHeader";
import Ionicons from "react-native-vector-icons/Ionicons";
import Spacer from "../../../../../components/themedui/Spacer";
import { InfoLineIc } from "../../../../../components/icons/IconsMap";
import styles from "../styles/styles";

const SPRING_ICON = require("../../../../../../assets/images/iconlist/spring_point.png");

export default function ReferStep() {
  const steps = [
    {
      text: "Invite your friends to join Moniespring using your referral link.",
      amount: "+₦100",
    },
    {
      text: "Your friend installs the app and makes a transaction of at least ₦200.",
      amount: "+₦100",
    },
    {
      text: "Your friend verifies their account (Tier 2).",
      amount: "+₦300",
    },
    {
      text: "Once verified, you’ll receive 500 Springpoints as your reward!",
    },
  ];

  return (
    <ThemedCard style={styles.refhowBox}>
      <AmountHeader title="Steps" style={styles.headerTitle} />
      <Spacer height={12} />
      {steps.map((item, index) => (
        <View key={index} style={styles.refhowItem}>
          <View style={styles.counterBadge}>
            {index === steps.length - 1 ? (
              <InfoLineIc
                width={16}
                height={16}
                style={{
                  color: Colors.white,
                  fontFamily: "Poppins-SemiBold",
                }}
              />
            ) : (
              <ThemedText style={styles.counterText}>{index + 1}</ThemedText>
            )}
          </View>

          <View style={styles.refhowContent}>
            {index === steps.length - 1 ? (
              <ThemedText style={styles.refhowSubtext}>
                Once verified, you’ll receive{" "}
                <Text
                  style={{
                    color: Colors.primary,
                    fontFamily: "Poppins-SemiBold",
                  }}
                >
                  500 Springpoints
                </Text>{" "}
                as your reward!
              </ThemedText>
            ) : (
              <ThemedText style={styles.refhowSubtext}>{item.text}</ThemedText>
            )}
          </View>

          {item.amount && (
            <View style={styles.refhowReward}>
              <Image source={SPRING_ICON} style={styles.refhowIc} />
              <ThemedText style={styles.refhowAmnt}>{item.amount}</ThemedText>
            </View>
          )}
        </View>
      ))}
    </ThemedCard>
  );
}
