import React, { useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useRoute } from "@react-navigation/native";
import { useUser } from "../../context/user/usercontext/UserContext";
import { useThemeColors } from "../../context/useThemeColors";
import { fetchUserTransactions } from "./fetch/TransactionThunks";
import { selectHistorySections } from "../../Redux/utils/TransactionSlice";
import { TransactionCategoryMap } from "./components/TransactionFilterMap";
import useFetchWithRefresh from "./hooks/useFetchWithRefresh";
import TransactionFileData from "./TransactionFileData/TransactionFileData";
import TransactionDropdown from "./components/TransactionSort";
import TransactionEmptyState from "./components/TransactionEmptyState";
import ThemedView from "../../components/themedui/ThemedView";

const getCategoryTitleByLabel = (label) => {
  const entry = Object.entries(TransactionCategoryMap).find(
    ([, mappedLabel]) => mappedLabel === label
  );
  return entry ? entry[0] : "All Categories";
};

export default function TransactionHistory({
  isRefreshing = false,
  onRefresh = () => {},
  refreshOffset = 0,
}) {
  const route = useRoute();
  const dispatch = useDispatch();
  const { user } = useUser();
  const theme = useThemeColors();

  const usersDocId = user?.$id;
  const navFilter = route.params?.filter;
  const initialCategory = navFilter
    ? getCategoryTitleByLabel(navFilter)
    : "All Categories";

  const [filterCategory, setFilterCategory] = useState(initialCategory);
  const [filterStatus, setFilterStatus] = useState("All Status");
  const [applyingFilter, setApplyingFilter] = useState(false);

  // when true we force the empty/error state UI to remain visible and show loader
  // while a retry fetch is happening. This prevents the list from flashing old data.
  const [suppressExisting, setSuppressExisting] = useState(false);

  const transactions = useSelector(selectHistorySections);
  const noTransactions = !transactions || transactions.length === 0;

  const { initialLoading, refreshing, fetchError, handleRefresh } =
    useFetchWithRefresh({
      thunk: fetchUserTransactions,
      usersDocId,
      onRefresh,
    });

  // wrapper to prevent flashing old data while retrying
  const retryFetch = async () => {
    if (!usersDocId) return;
    // ensure empty/error state stays visible and shows loader
    setSuppressExisting(true);
    try {
      await handleRefresh(true);
    } catch (err) {
      // optional: handle/log
    } finally {
      // keep suppressExisting briefly cleared so UI updates to the true state
      setSuppressExisting(false);
    }
  };

  return (
    <ThemedView style={{ flex: 1 }}>
      {/* Dropdown always visible */}
      <TransactionDropdown
        defaultCategory={filterCategory}
        onSelect={async (value) => {
          setApplyingFilter(true);

          const statuses = [
            "All Status",
            "Success",
            "Failed",
            "Pending",
            "Refunded",
            "Reverse",
          ];

          // simulated fetch delay (replace with await handleRefresh(true) for server-side filtering)
          await new Promise((res) => setTimeout(res, 1500));

          if (statuses.includes(value)) {
            setFilterStatus(value);
          } else {
            setFilterCategory(value);
          }

          setApplyingFilter(false);
        }}
      />

      <View style={{ flex: 1 }}>
        {initialLoading ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <ActivityIndicator size="large" color={theme.constColor} />
          </View>
        ) : suppressExisting ? (
          // Force the empty/error state UI with loader while retrying.
          <TransactionEmptyState
            description={fetchError}
            image={require("../../../assets/images/iconlist/neterr.png")}
            // hide the retry button while retrying to avoid repeated taps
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
            refreshing={refreshing}
          />
        ) : (
          // Only mount the list when we're not suppressing existing UI during retry
          <TransactionFileData
            transactions={transactions} // pass original array (important)
            filterCategory={filterCategory}
            filterStatus={filterStatus}
            refreshing={refreshing}
            onRefresh={() => handleRefresh(true)}
            refreshOffset={refreshOffset}
            applyingFilter={applyingFilter} // new prop
          />
        )}
      </View>
    </ThemedView>
  );
}
