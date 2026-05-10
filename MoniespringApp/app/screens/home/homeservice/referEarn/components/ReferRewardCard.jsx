// ReferRewardCard.jsx
import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import ThemedGray from "../../../../../components/themedui/ThemedGray";
import ThemedDivider from "../../../../../components/themedui/ThemedDivider";
import ThemedText from "../../../../../components/themedui/ThemedText";
import { RightArr } from "../../../../../components/icons/globalicons/Globalicons";
import styles from "../styles/styles";
import { PriceFormat } from "../../../../../components/amountbox/utils/PhoneUtils";
const SPRING_ICON = require("../../../../../../assets/images/iconlist/spring_point.png");
const INVITEES_ICON = require("../../../../../../assets/images/iconlist/inviteeP.webp");


const ReferRewardCard = ({
  referralCode,
  onCopy = () => {},
  onStepPress = () => {},
  theme,
  totalEarned = 0,
  inviteeCount = 0,
}) => {
  return (
    <ThemedCard style={styles.rewardWrapper}>
      <View style={styles.rewardCard}>
        <Image style={styles.coinIcon} source={SPRING_ICON} />
        <View style={styles.midBlock}>
          <ThemedGray style={styles.rewardLabel}>TOTAL REWARD</ThemedGray>
          <ThemedText style={styles.rewardAmount}>
            {PriceFormat(totalEarned)}
          </ThemedText>
        </View>

        <View style={styles.inviteesBlock}>
          <View style={styles.inviteTextWrap}>
            <ThemedGray style={styles.rewardLabel}>Invitees</ThemedGray>
            <ThemedText style={styles.rewardAmount}>{inviteeCount}</ThemedText>
          </View>
          <Image style={styles.coinIcon} source={INVITEES_ICON} />
        </View>
      </View>

      <ThemedDivider height={1} width="90%" />

      <ThemedCard style={styles.referralRow}>
        <View style={styles.refRow}>
          <View
            style={[styles.codePill, { backgroundColor: theme?.bgPrimary }]}
          >
            <ThemedText style={styles.codeText}>{referralCode}</ThemedText>
          </View>

          <Pressable style={styles.copyPill} onPress={onCopy}>
            <Text style={styles.copyLabel}>Copy</Text>
          </Pressable>
        </View>
      </ThemedCard>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: 10,
        }}
      >
        <Pressable style={styles.historyBtn} onPress={onStepPress}>
          <View style={styles.historyCenterRow}>
            <Text style={styles.historyTexttab}>
              {" "}
              Need to know how referrals work?
            </Text>
            <RightArr
              color={theme.constColor}
              size={16}
              style={{ marginLeft: 6 }}
            />
          </View>
        </Pressable>
      </View>
    </ThemedCard>
  );
};

export default ReferRewardCard;
