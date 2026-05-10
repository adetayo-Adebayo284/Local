import React from "react";
import { View, StyleSheet, Image, TouchableOpacity } from "react-native";

import ThemedText from "../../../components/themedui/ThemedText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import { RightArr } from "../../../components/icons/globalicons/Globalicons";
import { spacing } from "../../../utils/responsive/Spacing";
import { useThemeColors } from "../../../context/useThemeColors";
import FontSizes from "../../../constants/FontSize";
import { useNavigation } from "@react-navigation/native";

const GiftSpringHeader = ({
  springcashBal = "",
  onPress = null,
  badgeSource = null,
}) => {
  const defaultBadge =
    badgeSource ||
    require("../../../../assets/images/iconlist/spring_cash.png");

  const theme = useThemeColors();
  const navigation = useNavigation();

  const springCashHis = () => {
    navigation.navigate("SpringCashHistory");
  };

  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.7 : 1}
      onPress={springCashHis}
      style={[styles.card, { backgroundColor: theme.bgPrimary }]}
    >
      <View style={styles.leftRow}>
        <View style={styles.badgeWrap}>
          <Image
            source={defaultBadge}
            style={styles.badge}
            resizeMode="contain"
          />
        </View>

        <View style={styles.textWrap}>
          <ThemedGray style={styles.label}>Springcash</ThemedGray>
          <View style={styles.pointsRow}>
            <ThemedText style={styles.pointsText}>{String(springcashBal)}</ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.chevronWrap}>
        <RightArr size={18} color={theme.constColor} />
      </View>
    </TouchableOpacity>
  );
};

export default GiftSpringHeader;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.pH12,
    borderRadius: 12,
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  badgeWrap: {
    marginRight: 12,
  },
  badge: {
    width: 50,
    height: 50,
  },
  textWrap: {
    justifyContent: "center",
  },
  label: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginBottom: 4,
  },
  pointsRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  pointsText: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
  },

  chevronWrap: {
    paddingLeft: 8,
  },
});
