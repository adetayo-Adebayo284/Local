import { SafeLayout } from "../../../components/safelayout/SafeLayout";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useRef } from "react";
import { useSessionGuard } from "../../../context/user/hooks/useSessionGuard";
import { GlobalStyles } from "../../../constants/Colors";

import { useUser } from "../../../context/user/usercontext/UserContext";
import { fetchUserTransactions } from "../../../screens/transactions/fetch/TransactionThunks";
import { useWindowDimensions } from "react-native";
import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import useHomeRefresh from "../hooks/useHomeRefresh";
import ReminderCard from "../components/RecentTrf";
import UseDoubleBackExit from "../../../hooks/UseDoubleBackExit";
import TransactionBox from "../components/TransactionBox";
import BalanceBox from "../components/BalanceBox";
import HomeService from "../components/HomeService";
import Spacer from "../../../components/themedui/Spacer";
import HomeHeader from "../../../components/header/HomeHeader";

import AdsCarousel from "../../../components/ads/AdsCarousel";

const HomeScreen = () => {
  const { requireUserSession } = useSessionGuard();

  const { user, ninProfile } = useUser();
  const balanceRef = useRef();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const usersDocId = user?.$id ?? ninProfile?.$id ?? null;
  const isLoggedIn = Boolean(ninProfile?.first_name?.trim());
  UseDoubleBackExit();

  const refreshOffset = 30 + insets.top;
  const { refreshing, onRefresh } = useHomeRefresh(
    {
      balanceRef,
      usersDocId,
      fetchTransactionsThunk: fetchUserTransactions,
    },
    {
      intervalMs: 50000,
      minFocusIntervalMs: 35000,
    }
  );

  const cardData = [
    {
      title: "Share the Love",
      description:
        "Invite friends and earn 500 Springpoints for each one who joins!",
      image: require("../../../../assets/images/iconlist/inviteBg.webp"),
      onPress: () => navigation.navigate("ReferAndEarnScrn"),
      pressable: true,
    },
    {
      title: "Transaction Alert",
      description: "Get notified instantly",
      image: require("../../../../assets/images/iconlist/kyc1.png"),
    },
    {
      title: "Transaction Alert",
      description: "Get notified instantly",
      image: require("../../../../assets/images/iconlist/kyc1.png"),
    },
  ];

  const { height } = useWindowDimensions();
  const { top: safeTop, bottom: safeBottom } = useSafeAreaInsets();
  const HEADER_HEIGHT = height * 0.01;
  return (
    <SafeLayout>
      <HomeHeader
        showTier={false}
        onAvatarPress={() =>
          navigation.navigate(isLoggedIn ? "UserProfileScrn" : "Login")
        }
        showSettings={true}
        showNotification={true}
        onSettingsPress={() =>
          navigation.navigate(isLoggedIn ? "Settings" : "Login")
        }
        onNotificationPress={() =>
          navigation.navigate(isLoggedIn ? "NotificationMessgScrn" : "Login")
        }
        notificationCount={isLoggedIn ? 3 : 0}
      />

      <ThemedScrolled
        enableRefresh={true}
        refreshing={refreshing}
        onRefresh={() => onRefresh(true)}
        refreshOffset={refreshOffset}
        extraBottom={16 + safeBottom}
        style={GlobalStyles.allContainer}
        contentContainerStyle={{
          paddingTop: HEADER_HEIGHT + safeTop,
        }}
      >
        <BalanceBox ref={balanceRef} />
        <Spacer height={hp("1.3%")} />
        <ReminderCard />
        <Spacer height={hp("1.3%")} />
        <TransactionBox />
        <Spacer height={hp("1.3%")} />
        <HomeService />

        <Spacer height={hp("1.7%")} />
        <AdsCarousel />

        <Spacer height={hp("9%")} />
      </ThemedScrolled>
    </SafeLayout>
  );
};

export default HomeScreen;
