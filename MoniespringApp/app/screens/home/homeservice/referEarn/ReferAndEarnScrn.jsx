import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  ImageBackground,
  ActivityIndicator,
  InteractionManager,
  Image,
} from "react-native";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";

import { GlobalStyles, Colors } from "../../../../constants/Colors";
import { useThemeColors } from "../../../../context/useThemeColors";
import { useNavigation } from "@react-navigation/native";
import { getInviteesForReferrer } from "./services/userReferralEventService";
import { referralSummaryByUserId } from "../../../home/homeservice/referEarn/services/referralSummaryService";
import { mapInviteesForUI } from "./services/referralSteps";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import ReferStep from "./components/ReferStep";
import Spacer from "../../../../components/themedui/Spacer";

import styles from "./styles/styles";
import ReferRewardCard from "./components/ReferRewardCard";
import * as Clipboard from "expo-clipboard";
import GlobalAvatarIc from "../../../../components/icons/globalicons/Globalicons";
import Toast from "react-native-toast-message";

import MoreServiceItem from "../../../../components/moreservicebox/MoreServiceItem";

export default function ReferAndEarnScrn() {
  const theme = useThemeColors();
  const navigation = useNavigation();
  const { user } = useUser();

  const [referralSummaryLocal, setReferralSummaryLocal] = useState(
    user?.referralSummary || {}
  );
  const referralSummaryFromCtx = user?.referralSummary || {};
  const referralCode = user?.userUniqueRefCode || "—";

  const scrollRef = useRef(null);
  const [stepsOffset, setStepsOffset] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [invitees, setInvitees] = useState([]);

  useEffect(() => {
    let mounted = true;
    const MIN_DELAY_MS = 400;
    let timeoutId = null;

    const waitForInteractions = new Promise((resolve) => {
      InteractionManager.runAfterInteractions(() => resolve(true));
    });

    const minDelay = new Promise((resolve) => {
      timeoutId = setTimeout(resolve, MIN_DELAY_MS);
    });

    Promise.all([waitForInteractions, minDelay]).then(async () => {
      if (!mounted) return;

      const usersDocId = user?.usersDocId || user?.$id;
      if (!usersDocId) {
        setInitialLoading(false);
        return;
      }

      try {
        const summaryPromise = user?.referralSummary
          ? Promise.resolve(user.referralSummary)
          : referralSummaryByUserId(usersDocId).catch((e) => {
              console.warn("failed fetching referral summary (non-fatal):", e);
              return null;
            });

        const inviteesPromise = getInviteesForReferrer(usersDocId, {
          checkKycByUserDoc: true,
          resolveByPhone: true,
          limit: 200,
        }).catch((e) => {
          console.warn("failed fetching invitees (non-fatal):", e);
          return [];
        });

        const [summaryResult, inviteesResult] = await Promise.all([
          summaryPromise,
          inviteesPromise,
        ]);

        if (!mounted) return;

        if (summaryResult) setReferralSummaryLocal(summaryResult);

        const mappedRows = mapInviteesForUI(inviteesResult || []);
        console.log("Mapped invitees for UI:", mappedRows);
        setInvitees(mappedRows);
      } catch (err) {
        console.warn(
          "ReferAndEarnScrn: combined load failed (non-fatal):",
          err
        );
      } finally {
        if (mounted) setInitialLoading(false);
      }
    });

    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [user?.$id, user?.usersDocId]);

  const handleHistoryPress = () => {
    navigation.navigate("ReferralHistScrn");
  };

  const handleCopy = async () => {
    if (!referralCode || referralCode === "—") {
      Toast.show({
        type: "customToast",
        text1: "Referral code not available yet",
        visibilityTime: 1800,
        props: { showIcon: true },
      });
      return;
    }

    try {
      await Clipboard.setStringAsync(referralCode);
      Toast.show({
        type: "customToast",
        text1: "Referral code copied!",
        visibilityTime: 1600,
        props: { showIcon: false },
      });
    } catch (err) {
      console.error("Clipboard error:", err);
      Toast.show({
        type: "customToast",
        text1: "Failed to copy. Try again.",
        visibilityTime: 1800,
        props: { showIcon: true },
      });
    }
  };

  const scrollToSteps = () => {
    const offset = Math.max(0, (stepsOffset || 0) - 24);
    if (scrollRef.current?.scrollTo) {
      scrollRef.current.scrollTo({ y: offset, animated: true });
    }
  };

  if (initialLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.tintLighter }}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={Colors.black} />
        </View>
      </View>
    );
  }

  const summaryToShow = {
    totalEarned:
      referralSummaryLocal?.totalEarned ??
      referralSummaryFromCtx?.totalEarned ??
      0,
    inviteeCount:
      referralSummaryLocal?.inviteeCount ??
      referralSummaryFromCtx?.inviteeCount ??
      0,
  };

  return (
    <ThemedScrolled
      ref={scrollRef}
      gradientColors={[Colors.tintLighter, Colors.tintLighter, theme.bgPrimary]}
      gradientLocations={[0, 0.3, 1]}
      style={GlobalStyles.allContainer}
    >
      <View style={{ flex: 1 }}>
        <ImageBackground
          source={{
            uri: "https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/692ad1820034536c4ed8/view?project=67ffd77c0006f3f6290a&mode=admin",
          }}
          style={styles.headerBg}
          imageStyle={{ width: "100%" }}
          resizeMode="cover"
        >
          <View style={styles.headerTextWrap}>
            <Text style={styles.referText}>Refer your friends</Text>
            <Text style={[styles.earnText, { color: Colors.black }]}>
              <Text>&</Text> Earn 500 Springpoints
            </Text>
          </View>
        </ImageBackground>

        <ReferRewardCard
          referralCode={referralCode}
          totalEarned={summaryToShow.totalEarned}
          inviteeCount={summaryToShow.inviteeCount}
          theme={theme}
          onCopy={handleCopy}
          onStepPress={scrollToSteps}
        />

        <Spacer height={25} />

        <MoreServiceItem
          title={"Track Your Invitees"}
          description={"View invitees and their referral status"}
          iconComponent={GlobalAvatarIc}
          onPress={handleHistoryPress}
        />

        <View
          onLayout={(e) => {
            const { y } = e.nativeEvent.layout;
            setStepsOffset(y + (scrollRef.current?.contentOffset?.y || 0));
          }}
        >
          <ReferStep />
        </View>
      </View>
    </ThemedScrolled>
  );
}
