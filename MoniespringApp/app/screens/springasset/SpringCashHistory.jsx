// SpringCashHistory.js
import React, { useMemo, useState } from "react";
import { SafeAreaView, View, ActivityIndicator } from "react-native";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import { useDispatch, useSelector } from "react-redux";
import { useUser } from "../../context/user/usercontext/UserContext";
import { useThemeColors } from "../../context/useThemeColors";
import { AmountFormat } from "../../components/amountbox/utils/PhoneUtils";
import { fetchUserSpringcashHistory } from "./redux/springcashHistoryThunks";
import { selectHistorySections } from "../../Redux/utils/TransactionSlice";
import SpringcashFileData from "./components/SpringcashFileData";
import useWalletBalance from "../../Redux/hooks/useWalletBalance";
import useFetchWithRefresh from "../transactions/hooks/useFetchWithRefresh";
import TransactionEmptyState from "../transactions/components/TransactionEmptyState";

const SpringCashHistory = () => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { user } = useUser();
  const usersDocId = user?.$id;

  const { loading, refreshBalance, springCash } = useWalletBalance();

  const sectionsData = useSelector(selectHistorySections);

  // fetch state like TotalAsset
  const { initialLoading, refreshing, fetchError, handleRefresh } =
    useFetchWithRefresh({
      thunk: fetchUserSpringcashHistory,
      usersDocId,
    });

  const [suppressExisting, setSuppressExisting] = useState(false);

  const retryFetch = async () => {
    if (!usersDocId) return;
    setSuppressExisting(true);
    try {
      await handleRefresh(true);
    } finally {
      setSuppressExisting(false);
    }
  };

  // available balance formatting
  const available = useMemo(() => {
    if (loading) return "N/A";
    if (springCash === null || springCash === undefined || springCash === "")
      return "₦0.00";
    try {
      return `₦${AmountFormat(springCash)}`;
    } catch {
      const numeric =
        parseFloat(String(springCash).replace(/[^\d.-]/g, "")) || 0;
      return `₦${numeric.toFixed(2)}`;
    }
  }, [springCash, loading]);

  return (
    <ThemedView style={{ flex: 1, backgroundColor: theme.bgPrimary }}>
      <View style={{ flex: 1 }}>
        {initialLoading ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <ActivityIndicator size="large" color={theme.constColor} />
          </View>
        ) : suppressExisting ? (
          <TransactionEmptyState
            description={fetchError}
            image={require("../../../assets/images/iconlist/neterr.png")}
            showButton={false}
            refreshing={true}
          />
        ) : fetchError ? (
          <TransactionEmptyState
            description={fetchError}
            image={require("../../../assets/images/iconlist/neterr.png")}
            buttonTitle="Retry Now"
            showButton={true}
            onButtonPress={() => retryFetch()}
            refreshing={refreshing}
          />
        ) : (
          <SpringcashFileData
            sectionsData={sectionsData}
            available={available}
            onHowToPress={() => console.log("Show how-to modal")}
            onPressSubHeader={(sectionTitle) =>
              console.log("Subheader pressed:", sectionTitle)
            }
            onRefreshList={() => handleRefresh(true)}
          />
        )}
      </View>
    </ThemedView>
  );
};

export default SpringCashHistory;
