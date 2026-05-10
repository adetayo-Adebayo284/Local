import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { Colors } from "../../../../constants/Colors";
import { useNavigation } from "@react-navigation/native";
import GlobalAvatar from "../../../../components/avatar/GlobalAvatar";
import RightAr from "../../../../components/icons/seticons/RightAr";
import FontSizes from "../../../../constants/FontSize";
import { spacing } from "../../../../utils/responsive/Spacing";
import { useIdentity } from "../../../../context/user/hooks/useIdentity";

const ProfileCard = () => {
  const navigation = useNavigation();
  const { user, userProfile, tierLabel } = useUser();
  const { trueIdentity, avatarSource } = useIdentity() || {};

  const identityFirst = (trueIdentity?.first_name || "").trim();
  const nickname = (user?.userNickname || userProfile?.nickname || "").trim();
  const displayName = nickname.length > 0 ? nickname : identityFirst || "User";

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatarWrapper}>
          <GlobalAvatar
            width={60}
            height={60}
            edit={true}
            onPress={() => navigation.navigate("ChangeAvatarScrn")}
            source={avatarSource}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>{displayName}</Text>

          <View style={styles.kycRow}>
            <Text style={styles.kycText}>KYC Level: {tierLabel}</Text>

            <Pressable
              style={styles.upgradeBtn}
              onPress={() => navigation.navigate("KycLevelScrn")}
            >
              <Text style={styles.upgradeText}>Upgrade</Text>
              <RightAr size={14} color={"#fff"} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    padding: spacing.pH16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrapper: {
    marginRight: 16,
  },
  info: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    color: Colors.white,
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
  },
  kycRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    justifyContent: "space-between",
    width: "100%",
  },
  kycText: {
    color: Colors.white,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  upgradeBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.3)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    minWidth: 70,
    justifyContent: "center",
  },
  upgradeText: {
    color: Colors.white,
    fontSize: FontSizes.xxs,
    marginRight: 6,
    fontFamily: "Poppins-Medium",
  },
});

export default ProfileCard;
