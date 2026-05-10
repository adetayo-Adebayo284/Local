import React, { useState } from "react";
import { SafeAreaView, View, ActivityIndicator } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useUser } from "../../context/user/usercontext/UserContext";
import { useThemeColors } from "../../context/useThemeColors";
import { fetchUserSpringAssets } from "./redux/SpringAssetThunk";
import useFetchWithRefresh from "../transactions/hooks/useFetchWithRefresh";
import { selectHistorySections } from "../../Redux/utils/TransactionSlice";
import TransactionFileData from "../transactions/TransactionFileData/TransactionFileData";
import TransactionEmptyState from "../transactions/components/TransactionEmptyState";

export default function SpringTotalAsset({
  refreshOffset = 0,
  onRefresh = () => {},
}) {
  const dispatch = useDispatch();
  const { user } = useUser();
  const theme = useThemeColors();

  const usersDocId = user?.$id;

  // default category selection
  const [filterCategory, setFilterCategory] = useState("All Categories");
  const [filterStatus, setFilterStatus] = useState("All Status");

  // always pull transactions from Redux (consistent with TransactionHistory)
  const transactions = useSelector(selectHistorySections);
  const noTransactions = !transactions || transactions.length === 0;

  const { initialLoading, refreshing, fetchError, handleRefresh } =
    useFetchWithRefresh({
      thunk: fetchUserSpringAssets,
      usersDocId,
      onRefresh,
    });

  // When true keep empty/error UI visible and show loader while retrying
  const [suppressExisting, setSuppressExisting] = useState(false);

  const retryFetch = async () => {
    if (!usersDocId) return;
    setSuppressExisting(true);
    try {
      await handleRefresh(true);
    } catch (err) {
    } finally {
      setSuppressExisting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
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
            onButtonPress={() => {}}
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
        ) : noTransactions ? (
          <TransactionEmptyState
            description={refreshing ? "" : "No transactions have been made yet"}
            image={
              refreshing
                ? require("../../../assets/images/iconlist/emptyState.png")
                : require("../../../assets/images/iconlist/emptyState.png")
            }
            showButton={!refreshing}
            onButtonPress={() => retryFetch()}
            refreshing={refreshing}
          />
        ) : (
          <TransactionFileData
            transactions={transactions}
            filterCategory={filterCategory}
            filterStatus={filterStatus}
            refreshing={refreshing}
            onRefresh={() => handleRefresh(true)}
            refreshOffset={refreshOffset}
            showBalanceAfter={true}
            showStatusTran={false}
            showHedAmnt={false}
            showHedArr={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
