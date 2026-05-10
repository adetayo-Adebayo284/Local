// UpdatedBalanceCard.jsx
import React, { forwardRef, useImperativeHandle } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import Asteriks from "../../../components/icons/Asteriks";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import FontSizes from "../../../constants/FontSize";
import { useThemeColors } from "../../../context/useThemeColors";
import { GlobalStyles, Colors } from "../../../constants/Colors";
import {
  canNavigate,
  unlockNavigation,
} from "../../../utils/navigation/navigationLock";
import { RightArr } from "../../../components/icons/globalicons/Globalicons";
import { useWalletBalance } from "../../../Redux/hooks/useWalletBalance";
import BubbleText from "../../../components/bubbleText/BubbleText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import Spacer from "../../../components/themedui/Spacer";
import styles from "../../homescreen/styles/balanceBoxSty";
import { useEyeVisibility } from "../../../components/eyeToggle/context/eyeToggleContext";
import EyeVisibilityToggle from "../../../components/eyeToggle/eyeVisibilityToggle";
import { useNavigation } from "@react-navigation/native";

const MeCard = forwardRef((props, ref) => {
  const theme = useThemeColors();
  const navigation = useNavigation();
  // shared visibility hook (no local state)
  const { isVisible } = useEyeVisibility();
  const showBalance = isVisible("balance"); // shared key

  const {
    loading,
    hasLoaded,
    mainBalance,
    springCash,
    refreshBalance,
    isConnected,
  } = useWalletBalance();

  useImperativeHandle(ref, () => ({
    refreshBalance,
  }));

  const navigateTo = (screen, params = {}) => {
    if (!canNavigate()) return;
    navigation.navigate(screen, params);

    // unlock after short delay to prevent double tap
    setTimeout(() => unlockNavigation(), 300);
  };

  const renderHiddenBalance = () => (
    <View style={styles.hiddenBalances}>
      <View style={styles.asterikRow}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Asteriks key={index} size={12} fill={theme.text} />
        ))}
      </View>
    </View>
  );

  return (
    <ThemedCard style={styles.wrapper}>
      <View style={[styles.balanceBox, GlobalStyles.padding]}>
        {/* Top Row */}
        <View style={styles.balanceTop}>
          <View style={styles.balanceLeftSec}>
            <ThemedText style={styles.smallTxt}>Total Balance</ThemedText>

            {/* Shared toggle — toggles the "balance" key globally */}
            <EyeVisibilityToggle
              syncKey="balance"
              size={15}
              color={theme.text}
              style={{ padding: 10 }}
            />
          </View>
        </View>

        {/* Amount Row */}
        <View style={styles.balanceRow}>
          <Pressable
            onPress={() => navigateTo("SpringAssets")}
            style={styles.balanceAmnt}
          >
            {isConnected ? (
              loading ? (
                <ActivityIndicator size="small" color={theme.text} />
              ) : hasLoaded && showBalance ? (
                <ThemedText style={styles.amounttxs}>
                  ₦{" "}
                  {mainBalance?.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </ThemedText>
              ) : (
                hasLoaded && renderHiddenBalance()
              )
            ) : (
              <BubbleText
                title=" Please check your network internet"
                maxWidth={180}
                triangleAlign="left"
                backgroundColor="rgba(255, 255, 255, 0.7)"
                textColor={Colors.warning}
              />
            )}

            {isConnected && !loading && <RightArr size={12} />}
          </Pressable>
        </View>

        {/* SpringCash Row */}
        <View style={styles.springCashRow}>
          <ThemedGray>
            Springcash :
            <ThemedText style={styles.sprignch}>
              {" "}
              {showBalance && isConnected
                ? `₦ ${springCash?.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}`
                : showBalance === false
                ? " ****"
                : ` ₦ ${springCash?.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}`}
            </ThemedText>
          </ThemedGray>

          <ThemedBtn
            title={"Earn more"}
            width="30%"
            paddingVertical={6}
            fontSize={FontSizes.xxs}
          />
        </View>
      </View>
    </ThemedCard>
  );
});

export default MeCard;
