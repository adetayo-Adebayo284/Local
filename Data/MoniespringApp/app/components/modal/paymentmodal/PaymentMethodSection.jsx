// components/modals/PaymentModal/PaymentMethodSection.jsx

import React, { useEffect, useRef } from "react";
import { View, Pressable, Animated, StyleSheet, Text } from "react-native";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import ThemedView from "../../themedui/ThemedView";
import Spacer from "../../themedui/Spacer";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";
import { Colors } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";
import { AmountFormat } from "../../amountbox/utils/PhoneUtils";
import { RightArr } from "../../icons/globalicons/Globalicons";

const PaymentMethodSection = ({ totalBalance, showAddMoney, onAddMoney }) => {
  const fadeAnim = useRef(new Animated.Value(showAddMoney ? 1 : 0)).current;
  const slideAnim = useRef(new Animated.Value(showAddMoney ? 0 : -10)).current;
  const theme = useThemeColors();

  return (
    <>
      {/* HEADER */}
      <ThemedCard style={styles.paymentMethodHeader}>
        <ThemedText style={styles.paymentMethodTitle}>
          Payment Method
        </ThemedText>

        <Pressable hitSlop={10} style={styles.allPressable}>
          <View style={styles.allRow}>
            <ThemedGray style={styles.allText}>All</ThemedGray>

            <View style={styles.iconWrapper}>
              <RightArr width={12} height={12} color={Colors.gray} />
            </View>
          </View>
        </Pressable>
      </ThemedCard>

      {/* BALANCE BOX */}
      <Pressable
        style={[styles.rippleContainer, { backgroundColor: theme.bgPrimary }]}
      >
        <Spacer height={5} />

        <ThemedView style={{ flex: 1, marginRight: 5 }}>
          <ThemedView style={styles.iconcenter}>
            <ThemedText style={styles.methodText}>
              Available Balance: (₦{AmountFormat(totalBalance)})
            </ThemedText>
          </ThemedView>

          <Animated.View
            style={[
              styles.insufficientRow,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
                height: showAddMoney ? undefined : 0,
                overflow: "hidden",
              },
            ]}
          >
            <Text style={styles.insusffi}>
              Your account balance is insufficient for this transaction
            </Text>
          </Animated.View>
        </ThemedView>

        <Spacer height={10} />
      </Pressable>
    </>
  );
};

export default PaymentMethodSection;

const styles = StyleSheet.create({
  rippleContainer: {
    padding: spacing.pH10,
    borderRadius: 10,
  },

  paymentMethodHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  paymentMethodTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },

  allPressable: {
    justifyContent: "center",
    alignItems: "center",
  },

  allRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  allText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    paddingRight: 4,
  },

  iconWrapper: {
    width: 12,
    height: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  iconcenter: {
    flexDirection: "row",
    alignItems: "center",
  },

  insufficientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
    gap: 10,
  },

  insusffi: {
    color: Colors.pending2,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginTop: 5,
  },

  methodText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },

  btn: {
    paddingVertical: 5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    borderRadius: 25,
  },
  btntxt: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    color: Colors.white,
  },
});
