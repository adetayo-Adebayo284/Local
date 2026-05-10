import React, { useMemo, useCallback, useState, useEffect } from "react";
import { View, FlatList, ActivityIndicator } from "react-native";
import { Colors } from "../../../../../constants/Colors";
import { useThemeColors } from "../../../../../context/useThemeColors";

import ThemedGray from "../../../../../components/themedui/ThemedGray";
import ThemedText from "../../../../../components/themedui/ThemedText";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import GlobalAvatarIc from "../../../../../components/icons/globalicons/Globalicons";

import { maskRefPhone, renderStatusAmount } from "../utils/RferEarnHelp";
import Spacer from "../../../../../components/themedui/Spacer";
import ThemedDivider from "../../../../../components/themedui/ThemedDivider";
import SpringcashFilterTabs from "../../../../springasset/components/SpringcashFilterTabs";

import styles from "../styles/styles";
import { mapInviteesForUI, isFullyVerified } from "../services/referralSteps";
import { useUser } from "../../../../../context/user/usercontext/UserContext";
import { getInviteesForReferrer } from "../services/userReferralEventService";

export default function ReferReHistoryCard() {
  const theme = useThemeColors();
  const { user } = useUser();

  const [invitees, setInvitees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const tabToStatus = {
    All: null,
    Successful: "success",
    Pending: "pending",
    Failed: "failed",
  };

  // Fetch invitees from server and map for history
  useEffect(() => {
    let mounted = true;

    const fetchInvitees = async () => {
      if (!user?.$id && !user?.usersDocId) return;

      try {
        const inviteesResult = await getInviteesForReferrer(
          user?.usersDocId || user?.$id,
          { checkKycByUserDoc: true, resolveByPhone: true, limit: 200 }
        );

        if (!mounted) return;

        const mapped = (inviteesResult || []).map((r) => {
          const normalized = mapInviteesForUI([r])[0]; // reuse normalize
          const fullyVerified = isFullyVerified(normalized);

          return {
            ...normalized,
            date: r.$createdAt || "Unknown date",
            amount: fullyVerified ? "+ 500sp" : null,
            status: fullyVerified ? "success" : "pending",
          };
        });
        console.log("Mapped invitees for UI:", mapped);

        setInvitees(mapped);
      } catch (e) {
        console.warn("Failed to fetch referral history:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchInvitees();

    return () => {
      mounted = false;
    };
  }, [user?.$id, user?.usersDocId]);

  const filteredData = useMemo(() => {
    if (filter === "All" || !filter) return invitees;
    return invitees.filter((i) => i.status === tabToStatus[filter]);
  }, [filter, invitees]);

  const handleTabChange = (tab) => {
    setLoading(true);
    setFilter(tab);
    setTimeout(() => setLoading(false), 200);
  };

  const renderItem = useCallback(
    ({ item }) => (
      <View style={styles.refearnhisItemRow}>
        <View style={styles.refearnhisItemLf}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <GlobalAvatarIc size={24} color={Colors.primary} />
            <View style={{ width: 8 }} />
            <View>
              <ThemedText style={styles.refearnhisItemTit}>
                {maskRefPhone(item.phone)}
              </ThemedText>
              <ThemedGray style={styles.refearnhisItemDat}>
                {item.date}
              </ThemedGray>
            </View>
          </View>
        </View>
        <View style={styles.refearnhisItemRg}>{renderStatusAmount(item)}</View>
      </View>
    ),
    []
  );

  const ListEmpty = () => (
    <View style={{ padding: 24, alignItems: "center" }}>
      <ThemedGray style={{ textAlign: "center" }}>
        {filter === "All"
          ? "No referral history yet."
          : `No ${filter.toLowerCase()} items.`}
      </ThemedGray>
    </View>
  );

  return (
    <View style={styles.refearnhisCont}>
      <ThemedCard style={styles.refearnhisCard}>
        <Spacer height={20} />
        <View style={styles.header}>
          <SpringcashFilterTabs
            tabs={["All", "Successful", "Pending", "Failed"]}
            filter={filter}
            setFilter={handleTabChange}
          />
        </View>
        <Spacer height={5} />
        <ThemedDivider />
        {loading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 24,
            }}
          >
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <FlatList
            data={filteredData}
            keyExtractor={(i) => i.id}
            renderItem={renderItem}
            contentContainerStyle={{
              paddingBottom: 40,
              ...(filteredData.length === 0 && {
                flex: 1,
                justifyContent: "center",
              }),
            }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={ListEmpty}
          />
        )}
      </ThemedCard>
    </View>
  );
}
