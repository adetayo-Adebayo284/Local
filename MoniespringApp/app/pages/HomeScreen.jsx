import { SafeLayout } from "../components/safelayout/SafeLayout";
import { useNavigation } from "@react-navigation/native";
import ThemedScrolled from "../components/themedui/ThemedScrolled";
import UseDoubleBackExit from "../hooks/UseDoubleBackExit";
import TransactionBox from "../script/home/TransactionBox";
import BalanceBox from "../script/home/BalanceBox";
import { GlobalStyles } from "../constants/Colors";
import ReminderCard from "../script/home/RecentTrf";
import HomeService from "../script/home/HomeService";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import Spacer from "../components/themedui/Spacer";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { useState, useCallback, useRef } from "react";
import HomeHeader from "../components/header/HomeHeader";

export const BellIcon =
  "M20 17H22V19H2V17H4V10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10V17ZM18 17V10C18 6.68629 15.3137 4 12 4C8.68629 4 6 6.68629 6 10V17H18ZM9 21H15V23H9V21Z";

export const CsIc =
  "M19.9381 8H21C22.1046 8 23 8.89543 23 10V14C23 15.1046 22.1046 16 21 16H19.9381C19.446 19.9463 16.0796 23 12 23V21C15.3137 21 18 18.3137 18 15V9C18 5.68629 15.3137 3 12 3C8.68629 3 6 5.68629 6 9V16H3C1.89543 16 1 15.1046 1 14V10C1 8.89543 1.89543 8 3 8H4.06189C4.55399 4.05369 7.92038 1 12 1C16.0796 1 19.446 4.05369 19.9381 8ZM3 10V14H4V10H3ZM20 10V14H21V10H20ZM7.75944 15.7849L8.81958 14.0887C9.74161 14.6662 10.8318 15 12 15C13.1682 15 14.2584 14.6662 15.1804 14.0887L16.2406 15.7849C15.0112 16.5549 13.5576 17 12 17C10.4424 17 8.98882 16.5549 7.75944 15.7849Z";

const HomeScreen = () => {
  const [refreshing, setRefreshing] = useState(false);

  const balanceRef = useRef();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const minTime = new Promise((resolve) => setTimeout(resolve, 200));
      const refreshPromise = balanceRef.current?.refreshBalance();

      await Promise.all([minTime, refreshPromise]);
    } catch (error) {
      console.error("Refresh error", error);
    } finally {
      setTimeout(() => {
        setRefreshing(false);

        Toast.show({
          type: "customToast",
          text1: "Refresh complete",
          visibilityTime: 1200,
        });
      }, 300);
    }
  }, []);

  const navigation = useNavigation();
  UseDoubleBackExit();
  const insets = useSafeAreaInsets();
  const refreshOffset = 30 + insets.top;
  return (
    <SafeLayout>
      <HomeHeader
        showTier={false}
        onAvatarPress={() =>
          navigation.navigate("ProfileStack", { screen: "UserProfile" })
        }
        showSettings={true}
        showNotification={true}
        notificationIcon={BellIcon}
        onNotificationPress={() => navigation.navigate("ThemeOptions")}
        notificationCount={3}
      />
      <ThemedScrolled
        style={[GlobalStyles.allContainer]}
        contentContainerStyle={{ paddingBottom: hp("6%") }}
        enableRefresh={true}
        refreshing={refreshing}
        onRefresh={onRefresh}
        refreshOffset={refreshOffset}
      >
        {/* Balance Card */}
        <Spacer height={hp("7%")} />
        <BalanceBox ref={balanceRef} />

        {/* RECENT TRANSACTION */}
        <Spacer height={hp("1.2%")} />
        <ReminderCard />
        <Spacer height={hp("1.2%")} />
        {/* TRANSACTION ITEM */}
        <TransactionBox />
        {/* HOME SERVICES */}
        <Spacer height={hp("1.2%")} />
        <HomeService />

        <Spacer height={hp("1.2%")} />

        {/* HOME ADS */}
        <Spacer height={hp("1.9%")} />
      </ThemedScrolled>
      <Spacer height={hp("5.9%")} />
    </SafeLayout>
  );
};

export default HomeScreen;
