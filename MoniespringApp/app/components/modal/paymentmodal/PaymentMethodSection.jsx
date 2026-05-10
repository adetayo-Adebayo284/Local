// components/modals/PaymentModal/PaymentMethodSection.jsx

import React, { useEffect, useRef } from "react";
import { View, Pressable, Animated } from "react-native";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import ThemedView from "../../themedui/ThemedView";
import ThemedIcons from "../../themedui/ThemedIcons";
import ThemedBtn from "../../themedui/ThemedBtn";
import Spacer from "../../themedui/Spacer";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";
import { Colors } from "../../../constants/Colors";

export const RightArrow =
  "M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z";

export const Info =
  "M12 22C6.47715 22 2 17.5228 2 12 2 6.47715 6.47715 2 12 2 17.5228 2 22 6.47715 22 12 22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12 20 7.58172 16.4183 4 12 4 7.58172 4 4 7.58172 4 12 4 16.4183 7.58172 20 12 20ZM13 10.5V15H14V17H10V15H11V12.5H10V10.5H13ZM13.5 8C13.5 8.82843 12.8284 9.5 12 9.5 11.1716 9.5 10.5 8.82843 10.5 8 10.5 7.17157 11.1716 6.5 12 6.5 12.8284 6.5 13.5 7.17157 13.5 8Z";

const PaymentMethodSection = ({
  totalBalance,
  wallet,
  referral,
  showAddMoney,
  onOpenInfo,
  onAddMoney,
  setSelectedMethod,
  theme,
}) => {
  const fadeAnim = useRef(new Animated.Value(showAddMoney ? 1 : 0)).current;
  const slideAnim = useRef(new Animated.Value(showAddMoney ? 0 : -10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: showAddMoney ? 1 : 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: showAddMoney ? 0 : -10,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showAddMoney]);

  return (
    <ThemedCard>
      <View style={styles.paymentMethodHeader}>
        <ThemedText style={styles.paymentMethodTitle}>
          Payment Method
        </ThemedText>

        <Pressable hitSlop={10}>
          <ThemedGray style={styles.paymentMethodAll}>
            All{" "}
            <ThemedIcons
              pathData={RightArrow}
              size={16}
              strokeWidth={0}
              color="#9e98b3"
              style={{
                marginLeft: 4,
                transform: [{ rotate: "180deg" }, { translateY: -3 }],
              }}
            />
          </ThemedGray>
        </Pressable>
      </View>

      <Spacer height={1} />

      <ThemedView style={styles.selectPay}>
        <Pressable
          style={styles.methodOption}
          onPress={() => setSelectedMethod("combined")}
        >
          <ThemedView style={styles.addMoney}>
            <ThemedView style={{ flex: 1, marginRight: 5 }}>
              <ThemedView style={styles.iconcenter}>
                <ThemedText style={styles.methodText}>
                  Total Available Balance: (₦{totalBalance})
                </ThemedText>
                <Pressable
                  onPress={() =>
                    onOpenInfo &&
                    onOpenInfo(
                      "Total Balance Info",
                      "Both balance will be combined for this payment."
                    )
                  }
                  hitSlop={10}
                  style={{ marginLeft: 5 }}
                >
                  <ThemedIcons
                    pathData={Info}
                    size={16}
                    strokeWidth={0}
                    color="#9e98b3"
                  />
                </Pressable>
              </ThemedView>

              <Spacer height={2} />
              <ThemedGray>
                (Wallet Balance: ₦{wallet} + Referral: ₦{referral})
              </ThemedGray>

              <Animated.View
                style={[
                  styles.insufficientRow,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                    height: showAddMoney ? undefined : 0, // collapse when hidden
                    overflow: "hidden",
                  },
                ]}
              >
                <ThemedGray style={styles.insusffi}>
                  Insufficient total balance
                </ThemedGray>
                <ThemedBtn
                  paddingVertical={5}
                  width="25%"
                  paddingHorizontal={12}
                  title="Add Money"
                  onPress={onAddMoney}
                />
              </Animated.View>
            </ThemedView>
          </ThemedView>
        </Pressable>
      </ThemedView>

      <Spacer height={10} />
      <ThemedView style={styles.section}>
        <ThemedView style={styles.row}>
          <ThemedView style={styles.iconcenter}>
            <ThemedGray style={styles.label}>Earn Bonus</ThemedGray>
            <Pressable
              onPress={() =>
                onOpenInfo &&
                onOpenInfo(
                  "Earn Bonus",
                  "You will earn ₦10 cashback for this purchase."
                )
              }
              hitSlop={10}
              style={{ marginLeft: 5 }}
            >
              <ThemedIcons
                pathData={Info}
                size={16}
                strokeWidth={0}
                color="#9e98b3"
              />
            </Pressable>
          </ThemedView>

          <ThemedText style={[styles.value, { color: theme.constColor }]}>
            +₦10 Cashback
          </ThemedText>
        </ThemedView>
        <Spacer height={10} />
      </ThemedView>
    </ThemedCard>
  );
};

export default PaymentMethodSection;

const styles = {
  paymentMethodHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  paymentMethodTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  paymentMethodAll: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  selectPay: {
    borderRadius: 8,
  },
  methodOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.pH10,
    marginBottom: 10,
  },
  addMoney: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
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
  section: {
    borderRadius: 8,
    padding: spacing.pH12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  value: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  methodText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
};
