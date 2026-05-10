import React, { useState, useMemo, useEffect } from "react";
import {
  SectionList,
  RefreshControl,
  ActivityIndicator,
  View,
  Text,
} from "react-native";
import ThemedGray from "../../../components/themedui/ThemedGray";
import ThemedCard from "../../../components/themedui/ThemedCard";
import { useThemeColors } from "../../../context/useThemeColors";
import styles from "../styles/TransactionStyles";
import TransactionSectionHeader from "../components/TransactionSectionHeader";
import TransactionHistoryItem from "../components/TransactionHistoryItem";
import { useRoute } from "@react-navigation/native";
import { TransactionCategoryMap } from "../components/TransactionFilterMap";
import TransactionEmptyState from "../components/TransactionEmptyState";
import Loader from "../../../components/loaders/Loader";
import { useLoader } from "../../../components/loaders/hooks/useLoader";

const TransactionFileData = ({
  transactions = [],
  filterCategory = "All Categories",
  filterStatus = "All Status",
  refreshing = false,
  onRefresh = () => {},
  refreshOffset = 0,
  showBalanceAfter = false,
  showStatusTran = true,
  showHedAmnt = true,
  showHedArr = true,
  applyingFilter = false,
}) => {
  const theme = useThemeColors();
  const route = useRoute();
  const [visibleCounts, setVisibleCounts] = useState({});
  const [loadingSection, setLoadingSection] = useState(null);
  const mappedLabel = TransactionCategoryMap[filterCategory] || "all";
  const { showLoader, hideLoader, loaderProps } = useLoader();

  useEffect(() => {
    if (applyingFilter) {
      showLoader("ui");
    } else {
      hideLoader();
    }
  }, [applyingFilter]);

  // filter helper
  const getFilteredItems = (sectionData = []) => {
    const safeData = sectionData || [];
    let filteredItems;

    if (
      mappedLabel.toLowerCase() === "all" ||
      mappedLabel.toLowerCase().includes("all")
    ) {
      filteredItems = safeData;
    } else {
      filteredItems = safeData.filter((item) => {
        const categoryKey =
          item.category ||
          item.serviceKey ||
          item.transactionType ||
          (item.svc && item.svc.transactionType) ||
          item.label;

        return categoryKey
          ?.toString()
          .toLowerCase()
          .includes(mappedLabel.toLowerCase());
      });
    }

    if (filterStatus !== "All Status") {
      filteredItems = filteredItems.filter(
        (item) => item.status?.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    return filteredItems;
  };

  // Build a normalized sections array where each section has filtered data
  const sectionsToRender = useMemo(() => {
    if (!Array.isArray(transactions)) return [];
    return transactions.map((section) => {
      const filtered = getFilteredItems(section.data);
      return {
        ...section,
        data: filtered,
      };
    });
  }, [transactions, filterCategory, filterStatus]);

  const totalFilteredCount = useMemo(() => {
    return sectionsToRender.reduce((acc, s) => acc + (s.data?.length || 0), 0);
  }, [sectionsToRender]);

  if (totalFilteredCount === 0 && !applyingFilter) {
    return (
      <TransactionEmptyState
        description="No transaction records found"
        image={require("../../../../assets/images/iconlist/emptyState.png")}
      />
    );
  }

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
    const idxInSection = section.data.indexOf(item);
    if (idxInSection > visible - 1) return null;

    const isLastInSection = idxInSection === section.data.length - 1;
    const lastSection = sectionsToRender[sectionsToRender.length - 1];
    const isLastSection = lastSection && lastSection.title === section.title;

    const lastCardStyle = isLastInSection
      ? {
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          overflow: "hidden",
        }
      : {};

    return (
      <ThemedCard style={lastCardStyle}>
        <TransactionHistoryItem
          key={item.$id || item.transactionNo || index}
          item={item}
          theme={theme}
          showBalanceAfter={showBalanceAfter}
          showStatus={showStatusTran}
        />

        {isLastInSection && isLastSection && (
          <ThemedGray style={styles.endText}>- END -</ThemedGray>
        )}
      </ThemedCard>
    );
  };

  // header uses totals based on already-filtered section.data
  const renderSectionHeader = ({ section }) => {
    if (!section.data || section.data.length === 0) return null;

    const inflow = section.data
      .filter((i) => i.type === "inflow")
      .reduce((s, it) => s + (it.amount || 0), 0);
    const outflow = section.data
      .filter((i) => i.type === "outflow")
      .reduce((s, it) => s + (it.amount || 0), 0);

    const headerSection = { ...section, inflow, outflow };

    return (
      <TransactionSectionHeader
        section={headerSection}
        theme={theme}
        showHeaderAmount={showHedAmnt}
        showHeaderArrow={showHedArr}
      />
    );
  };

  // footer only displays "load more" or nothing
  // inside TransactionFileData (replace your current renderSectionFooter with this)

  const lastSectionTitle = sectionsToRender[sectionsToRender.length - 1]?.title;

  const renderSectionFooter = ({ section }) => {
    const totalItems = section.data?.length || 0;
    const visible = visibleCounts[section.title] || 15;

    if (!totalItems) return null;

    const isLastSection = section.title === lastSectionTitle;

    // Spacer that sits after the section items (so the next header is separated)
    const SectionSpacer = () => (
      <View style={{ height: 16 /* adjust gap */ }} />
    );

    // Show loading + spacer when there are more items to load
    if (visible < totalItems) {
      return (
        <View
          style={{
            padding: 10,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="small" color={theme.constColor} />
          <View style={{ width: 8 }} />
          <Text style={{ color: theme.constColor, fontSize: 13 }}>
            Loading more...
          </Text>

          {/* spacer after the load UI so next section header is separated */}
          {!isLastSection && <SectionSpacer />}
        </View>
      );
    }

    // No more to load -> render only the spacer (unless it's the final section)
    if (!isLastSection) {
      return <SectionSpacer />;
    }

    // If it's the last section, return null (or optionally small bottom padding handled via contentContainerStyle)
    return null;
  };

  return (
    <View style={{ flex: 1, marginTop: 10 }}>
      <SectionList
        sections={sectionsToRender}
        keyExtractor={(item, index) => item.$id || item.transactionNo || index}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        renderSectionFooter={renderSectionFooter}
        stickySectionHeadersEnabled
        contentContainerStyle={{ padding: 10 }}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.1}
        onEndReached={() => {
          sectionsToRender.forEach((section) => {
            if (section.data && section.data.length > 0) {
              loadMoreForSection(section.title, section.data.length);
            }
          });
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.constColor}
            colors={[theme.constColor]}
            progressViewOffset={refreshOffset}
            progressBackgroundColor={theme.bgPrimary}
          />
        }
        initialNumToRender={10}
        maxToRenderPerBatch={12}
        windowSize={7}
        updateCellsBatchingPeriod={50}
      />

      <Loader {...loaderProps} />
    </View>
  );
};

export default TransactionFileData;
