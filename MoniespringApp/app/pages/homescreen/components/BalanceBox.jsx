import React, { useState, forwardRef, useImperativeHandle } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import Asteriks from "../../../components/icons/Asteriks";

import ThemedView from "../../../components/themedui/ThemedView";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import FontSizes from "../../../constants/FontSize";
import { useThemeColors } from "../../../context/useThemeColors";
import { Colors, GlobalStyles } from "../../../constants/Colors";
import { useWalletBalance } from "../../../Redux/hooks/useWalletBalance";
import { useNavigation } from "@react-navigation/native";
import {
  canNavigate,
  unlockNavigation,
} from "../../../utils/navigation/navigationLock";
import { useEyeVisibility } from "../../../components/eyeToggle/context/eyeToggleContext";
import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";
import styles from "../styles/balanceBoxSty";
import EyeVisibilityToggle from "../../../components/eyeToggle/eyeVisibilityToggle";
import Spacer from "../../../components/themedui/Spacer";
import BubbleText from "../../../components/bubbleText/BubbleText";
import { LinearGradient } from "expo-linear-gradient";
import { RightArr } from "../../../components/icons/globalicons/Globalicons";

const BalanceBox = forwardRef((props, ref) => {
  const theme = useThemeColors();

  const navigation = useNavigation();
  const { isVisible } = useEyeVisibility();
  const showBalance = isVisible("balance");

  const {
    loading,
    hasLoaded,
    mainBalance,
    refreshBalance,
    isConnected,
    walletError,
  } = useWalletBalance();

  useImperativeHandle(ref, () => ({
    refreshBalance,
  }));

  // Inside BalanceBox

  const navigateTo = (screen, params = {}) => {
    if (!canNavigate()) return;
    navigation.navigate(screen, params);

    // unlock after short delay to prevent double tap
    setTimeout(() => unlockNavigation(), 300);
  };

  const renderHiddenBalance = () => (
    <View style={styles.hiddenBalance}>
      <View style={styles.asterikRow}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Asteriks key={index} size={12} fill={Colors.white} />
        ))}
      </View>
    </View>
  );

  return (
    <>
      <View style={[styles.wrapper]}>
        <LinearGradient
          colors={[Colors.primary, Colors.tintLighter]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceBox}
        >
          <View style={[styles.balanceBox, GlobalStyles.padding]}>
            {/* Top Row */}
            <View style={styles.balanceTop}>
              <View style={styles.balanceLeftSec}>
                <Image
                  source={require("../../../../assets/images/iconlist/secured_ic.png")}
                  style={styles.shield}
                />
                <Text style={styles.smallText}>Available Balance</Text>

                <EyeVisibilityToggle
                  syncKey="balance"
                  size={15}
                  color={Colors.white}
                />
              </View>

              <Pressable
                onPress={() =>
                  navigateTo("TransactionHistory", { filter: "all" })
                }
                android_ripple={{
                  color: theme.ripple,
                  borderless: false,
                  radius: 300,
                }}
              >
                <View style={styles.balanceRightSec}>
                  <Text style={styles.smallText}>Transaction History</Text>
                  <RightArr size={12} color={Colors.white} />
                </View>
              </Pressable>
            </View>
            <Spacer height={10} />
            {/* Amount Row */}
            <View style={styles.balanceRow}>
              {isConnected && !walletError ? (
                <>
                  {/* Amount Row -> Balance Pressable */}
                  <Pressable
                    style={styles.balanceAmnt}
                    onPress={() => navigateTo("SpringAssets")}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color={Colors.white} />
                    ) : hasLoaded && showBalance ? (
                      <ThemedText style={styles.amountText}>
                        ₦ {AmountFormat(mainBalance)}
                      </ThemedText>
                    ) : (
                      hasLoaded && renderHiddenBalance()
                    )}

                    {isConnected && !loading && (
                      <RightArr size={12} color={Colors.white} />
                    )}
                  </Pressable>

                  <ThemedBtn
                    title={"Add Money +"}
                    onPress={() => navigation.navigate("AddMoneyScrn")}
                    width="30%"
                    paddingVertical={6}
                    style={styles.iconbtn}
                    color={theme.constColor}
                    fontSize={FontSizes.xxs}
                  />
                </>
              ) : (
                // Not connected OR wallet error -> show single message + keep Add Money
                <>
                  <View style={{ flex: 1 }}>
                    <BubbleText
                      title=" Please check your network internet"
                      maxWidth={180}
                      triangleAlign="left"
                      backgroundColor="rgba(255, 255, 255, 0.7)"
                      textColor={Colors.warning}
                    />
                  </View>

                  <ThemedBtn
                    title={"Add Money +"}
                    onPress={() => navigation.navigate("AddMoneyScrn")}
                    width="30%"
                    paddingVertical={6}
                    style={styles.iconbtn}
                    color={theme.constColor}
                    activeOpacity={1}
                    fontSize={FontSizes.xxs}
                  />
                </>
              )}
            </View>
          </View>
        </LinearGradient>
      </View>
    </>
  );
});

export default BalanceBox;
