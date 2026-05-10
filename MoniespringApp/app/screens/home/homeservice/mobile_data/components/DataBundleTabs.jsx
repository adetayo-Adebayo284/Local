// DataBundleTabs.jsx  (modified)
import React, { useCallback, useEffect, memo } from "react";
import { View, FlatList, Pressable, Platform } from "react-native";
import { useThemeColors } from "../../../../../context/useThemeColors";
import ThemedGray from "../../../../../components/themedui/ThemedGray";
import styles from "../styles/DataBundleStyle";
import useTabScroller from "../hooks/useTabScroller";

const CONTENT_PAD = 15;
const PARENT_NOTIFY_DELAY = 80;
const PROGRAMMATIC_SUPPRESS_MS = 350;
const NOOP = () => {};

const MIN_WIDTH = 60;

const DataBundleTabs = ({
  tabList = [],
  activeTab = 0,
  onTabPress = NOOP,
  onTabScroll = undefined, // <-- NEW: parent can receive scrollToIndex
}) => {
  const theme = useThemeColors();

  const {
    listRef,
    onItemLayout,
    onContainerLayout,
    onScroll,
    onScrollBeginDrag,
    onScrollEndDrag,
    onMomentumScrollBegin,
    onMomentumScrollEnd,
    handlePress,
    scrollToIndex, // <-- make sure hook returns this (earlier hook did)
  } = useTabScroller({
    tabCount: tabList.length,
    contentPad: CONTENT_PAD,
    parentNotifyDelay: PARENT_NOTIFY_DELAY,
    programmaticSuppressMs: PROGRAMMATIC_SUPPRESS_MS,
    minWidth: MIN_WIDTH,
    onTabPress: onTabPress,
  });

  // Give parent access to scrollToIndex so it can sync header when content is swiped
  useEffect(() => {
    if (typeof onTabScroll === "function") {
      onTabScroll(scrollToIndex);
    }
    // only when onTabScroll or scrollToIndex changes
  }, [onTabScroll, scrollToIndex]);

  const renderItem = useCallback(
    ({ item, index }) => {
      return (
        <Pressable
          onPress={() => handlePress(index)}
          style={styles.tab}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <View onLayout={onItemLayout(index)} style={{ alignItems: "center" }}>
            <ThemedGray
              style={[
                styles.tabText,
                activeTab === index && [
                  styles.activeTabText,
                  { color: theme.text },
                ],
              ]}
            >
              {item}
            </ThemedGray>
            {activeTab === index && (
              <View
                style={[styles.indicator, { backgroundColor: theme.text }]}
              />
            )}
          </View>
        </Pressable>
      );
    },
    [activeTab, handlePress, onItemLayout, theme.text]
  );

  return (
    <FlatList
      ref={listRef}
      data={tabList}
      keyExtractor={(t) => t}
      renderItem={renderItem}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: CONTENT_PAD }}
      onLayout={onContainerLayout}
      onScroll={onScroll}
      scrollEventThrottle={16}
      onScrollBeginDrag={onScrollBeginDrag}
      onScrollEndDrag={onScrollEndDrag}
      onMomentumScrollBegin={onMomentumScrollBegin}
      onMomentumScrollEnd={onMomentumScrollEnd}
      removeClippedSubviews={Platform.OS === "android"}
    />
  );
};

export default React.memo(DataBundleTabs);
