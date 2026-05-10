import React, { useState, useEffect, useMemo } from "react";
import { View, SectionList, RefreshControl } from "react-native";

import { GlobalStyles } from "../../../constants/Colors";
import TransactionEmptyState from "../../transactions/components/TransactionEmptyState";
import { useThemeColors } from "../../../context/useThemeColors";
import SpringcashBalHeader from "./SpringcashBalHeader";
import SpringcashFilterTabs from "./SpringcashFilterTabs";
import SpringcashSectionHeader from "./SpringcashSectionHeader";
import SpringcashSectionFooter from "./SpringcashSectionFooter";
import styles from "../styles/SpringHisStyle";
import SpringcashTransactionItem from "../SpringcashTransactionItem";
import Spacer from "../../../components/themedui/Spacer";

export default function SpringcashFileData({
  sectionsData = [],
  available = "₦0.00",
  onHowToPress = () => {},
  onPressSubHeader = () => {},
}) {
  const [filter, setFilter] = useState("All");
  const [refreshing, setRefreshing] = useState(false);
  const [visibleCounts, setVisibleCounts] = useState({});
  const [loadingSection, setLoadingSection] = useState(null);

  const theme = useThemeColors();

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 900);
  };

  const filteredSections = useMemo(() => {
    if (filter === "All") return sectionsData;

    return sectionsData
      .map((section) => {
        let filteredData = section.data;
        if (filter === "Inflows") {
          filteredData = section.data.filter((item) => item.type === "inflow");
        } else if (filter === "Outflows") {
          filteredData = section.data.filter((item) => item.type === "outflow");
        }
        return { ...section, data: filteredData };
      })
      .filter((section) => section.data.length > 0);
  }, [filter, sectionsData]);

  // initialize visibleCounts for any new sections (default 15)
  useEffect(() => {
    setVisibleCounts((prev) => {
      const next = { ...prev };
      filteredSections.forEach((s) => {
        if (typeof next[s.title] === "undefined") next[s.title] = 15;
      });
      return next;
    });
  }, [filteredSections]);

  const loadMoreForSection = (sectionTitle, totalItems) => {
    if (loadingSection === sectionTitle) return;
    setLoadingSection(sectionTitle);

    setTimeout(() => {
      setVisibleCounts((prev) => {
        const current = prev[sectionTitle] || 15;
        if (current >= totalItems) return prev;
        return { ...prev, [sectionTitle]: current + 15 };
      });
      setLoadingSection(null);
    }, 500);
  };

  const renderItem = ({ item, index, section }) => {
    const visible = visibleCounts[section.title] || 15;
    return (
      <SpringcashTransactionItem
        item={item}
        index={index}
        section={section}
        visible={visible}
        filteredSections={filteredSections}
      />
    );
  };

const renderSectionHeader = ({ section }) => {
  const inflowTotal = section.data
    .filter((item) => item.type === "inflow")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const outflowTotal = section.data
    .filter((item) => item.type === "outflow")
    .reduce((sum, item) => sum + Math.abs(Number(item.amount)), 0);

  return (
    <SpringcashSectionHeader
      title={section.title}
      inflowTotal={inflowTotal}
      outflowTotal={outflowTotal}
      filter={filter}
      onPressSubHeader={() => onPressSubHeader(section.title)}
    />
  );
};

  /* EMPTY STATE */
  const renderEmpty = () => (
    <TransactionEmptyState
      description={"No Springcash rewards yet."}
      image={require("../../../../assets/images/iconlist/spring_vouch.png")}
    />
  );

  /* SECTION FOOTER */
  const renderSectionFooter = ({ section }) => {
    const visible = visibleCounts[section.title] || 15;

    return (
      <SpringcashSectionFooter
        sectionTitle={section.title}
        sectionData={section.data}
        visible={visible}
      />
    );
  };

  return (
    <View
      style={[
        GlobalStyles.allContainer,
        { backgroundColor: theme.bgSecondary },
      ]}
    >
      {/* Cashback Balance */}
      <SpringcashBalHeader available={available} onHowToPress={onHowToPress} />
      <Spacer height={10} />

      {/* Filter Tabs */}
      <SpringcashFilterTabs filter={filter} setFilter={setFilter} />

      {/* Sectioned Transactions with Pull-to-Refresh */}
      <SectionList
        sections={filteredSections}
        keyExtractor={(item, index) =>
          String(
            item.transactionNo ??
              item.$id ??
              item.id ??
              `${item.type ?? "txn"}-${index}`
          )
        }
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        renderSectionFooter={renderSectionFooter}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.constColor}
            colors={[theme.constColor]}
            progressBackgroundColor={theme.bgPrimary}
          />
        }
        ListEmptyComponent={renderEmpty}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.1}
        onEndReached={() => {
          filteredSections.forEach((section) => {
            if (section.data && section.data.length > 0) {
              loadMoreForSection(section.title, section.data.length);
            }
          });
        }}
      />
    </View>
  );
}
