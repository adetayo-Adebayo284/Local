import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Pressable,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { RightArr } from "../../../components/icons/globalicons/Globalicons";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import Spacer from "../../../components/themedui/Spacer";
import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";
import { useThemeColors } from "../../../context/useThemeColors";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";
import { useEyeVisibility } from "../../../components/eyeToggle/context/eyeToggleContext";
import EyeVisibilityToggle from "../../../components/eyeToggle/eyeVisibilityToggle";
import {
  canNavigate,
  unlockNavigation,
} from "../../../utils/navigation/navigationLock";
import ThemedBtn from "../../../components/themedui/ThemedBtn";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 30 - 16) / 2;

export default function SpringAssetCard({
  balance = "",
  cards = [],
  title = "Available Balance",
  showBtn = true,
}) {
  const { isVisible } = useEyeVisibility();
  const showBalance = isVisible("balance");

  const theme = useThemeColors();
  const navigation = useNavigation();

  // stable navigate helper that respects the navigation lock
  const navigateTo = useCallback(
    (screen, params = {}) => {
      if (!screen) return;
      if (!canNavigate()) return;
      navigation.navigate(screen, params);
      // unlock after short delay to prevent double taps
      setTimeout(() => unlockNavigation(), 300);
    },
    [navigation]
  );

  return (
    <>
      {/* Main balance card */}
      <ThemedCard style={styles.mainCard}>
        <View style={styles.centerRow}>
          <ThemedText style={styles.smallLabel}>{title}</ThemedText>
          <EyeVisibilityToggle syncKey="balance" size={16} color={theme.text} />
        </View>
        <Spacer height={8} />
        <ThemedText style={styles.bigBalance}>
          {balance === "N/A"
            ? "N/A"
            : showBalance
            ? `₦ ${AmountFormat(balance)}`
            : "****"}
        </ThemedText>

        {/* only render buttons when showBtn is true */}
        {showBtn && (
          <View style={styles.btnRow}>
            <ThemedBtn
              title="Add Money"
              onPress={() => navigateTo("AddMoneyScrn")}
              style={{ flex: 1, marginRight: 8 }}
              type="outline"
              fontSize={FontSizes.sm}
            />
            <ThemedBtn
              title="Withdraw"
              onPress={() => navigateTo("WithdrawScreen")}
              style={{ flex: 1 }}
              fontSize={FontSizes.sm}
            />
          </View>
        )}
      </ThemedCard>

      <Spacer height={12} />

      {/* Small cards grid */}
      <FlatList
        data={cards}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={styles.rowBetween}
        renderItem={({ item }) => (
          <View style={[styles.smallCardWrapper, { width: CARD_WIDTH }]}>
            <Pressable
              onPress={() =>
                item.screen ? navigateTo(item.screen, item.params ?? {}) : null
              }
              style={[styles.smallCard, { backgroundColor: theme.bgSecondary }]}
              android_ripple={{ color: theme.ripple, borderless: false }}
            >
              <View style={styles.smallCardTop}>
                <View style={styles.iconBox}>{item.icon}</View>
                <ThemedGray style={styles.smallTitle}>{item.title}</ThemedGray>
                <RightArr size={16} style={{ marginLeft: "auto" }} />
              </View>

              <ThemedText style={styles.smallAmount}>
                {item.amount === "N/A"
                  ? "N/A"
                  : showBalance
                  ? `₦ ${AmountFormat(item.amount)}`
                  : "****"}
              </ThemedText>
              {item.subtitle ? (
                <Text
                  style={[styles.smallSubtitle, { color: theme.constColor }]}
                >
                  {item.subtitle}
                </Text>
              ) : null}
            </Pressable>
          </View>
        )}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  mainCard: {
    width: "100%",
    borderRadius: 12,
    padding: spacing.pH16,
    alignItems: "center",
  },
  centerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  smallLabel: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  bigBalance: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.lg,
    letterSpacing: 0.4,
  },
  rowBetween: {
    justifyContent: "space-between",
    marginTop: 12,
  },
  smallCardWrapper: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    alignSelf: "flex-start",
  },

  smallCard: {
    padding: spacing.pH12,
  },

  rowBetween: {
    justifyContent: "space-between",
    marginTop: 12,
  },

  smallCardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  smallTitle: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xs,
  },
  smallAmount: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  smallSubtitle: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
    marginTop: 6,
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    width: "100%",
  },
});
