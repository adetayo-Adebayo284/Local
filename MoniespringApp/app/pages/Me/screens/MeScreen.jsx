import { useState, useCallback, useRef, useMemo } from "react";

import { SafeLayout } from "../../../components/safelayout/SafeLayout";
import { useNavigation } from "@react-navigation/native";

import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import UseDoubleBackExit from "../../../hooks/UseDoubleBackExit";
import HomeHeader from "../../../components/header/HomeHeader";
import SetMenuLs from "../../../screens/settings/components/SetMenuLs";
import MeMenuItems from "../../../../assets/data/MeScreen.json";
import { GlobalStyles } from "../../../constants/Colors";
import MeCard from "../components/MeCard";
import Spacer from "../../../components/themedui/Spacer";

import { useProfileConfig } from "../../../screens/home/profile/context/ProfileConfigContext";
import { useUser } from "../../../context/user/usercontext/UserContext";

export const SettingIcon =
  "M12 1L21.5 6.5V17.5L12 23L2.5 17.5V6.5L12 1ZM12 3.311L4.5 7.65311V16.3469L12 20.689L19.5 16.3469V7.65311L12 3.311ZM12 16C9.79086 16 8 14.2091 8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12C16 14.2091 14.2091 16 12 16ZM12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14Z";

const MeScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const balanceRef = useRef();
  const navigation = useNavigation();
  UseDoubleBackExit();
  const { tier, tierLabel, user } = useUser();
  const { profileItems, userProfile, ninProfile, loading, error } =
    useProfileConfig();

  const isLoggedIn = useMemo(() => {
    if (loading) return false;
    return Boolean(userProfile && ninProfile?.first_name?.trim());
  }, [userProfile, ninProfile, loading]);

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
      }, 300);
    }
  }, []);

  return (
    <SafeLayout>
      <HomeHeader
        showTier={true}
        tierText={tierLabel}
        onAvatarPress={() => {
          if (isLoggedIn) {
            navigation.navigate("UserProfileScrn");
          } else {
            navigation.navigate("Login");
          }
        }}
        onTierPress={() => navigation.navigate("KycLevelScrn")}
        showSettings={false}
        showNotification={true}
        notificationIcon={SettingIcon}
        onNotificationPress={() => {
          if (isLoggedIn) {
            navigation.navigate("Setting");
          } else {
            navigation.navigate("Login");
          }
        }}
      />

      <ThemedScrolled
        style={GlobalStyles.allContainer}
        enableRefresh={true}
        refreshing={refreshing}
        onRefresh={onRefresh}
      >
        <Spacer height={40} />

        <SetMenuLs menuData={MeMenuItems} showIcons={true} />
      </ThemedScrolled>
    </SafeLayout>
  );
};

export default MeScreen;
