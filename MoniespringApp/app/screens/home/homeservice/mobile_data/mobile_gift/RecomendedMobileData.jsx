import React from "react";
import { View, FlatList, ActivityIndicator, Text } from "react-native";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import Spacer from "../../../../../components/themedui/Spacer";
import styles from "../styles/DataBundleStyle";
import AmountHeader from "../../../../../components/amountbox/AmountHeader";
import RecomCard from "./components/RecomCard";
import TrackScrollbar from "./components/TrackScrollbar";
import ThemedText from "../../../../../components/themedui/ThemedText";
import useRecomData from "./components/hooks/useRecomData";
import { Colors } from "../../../../../constants/Colors";

const Animated = require("react-native").Animated;
const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

/**
 * helper: return first value that is not null/undefined
 * avoids using `??` and `||` mixed together in one expression
 */
function coalesce(...values) {
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v !== undefined && v !== null) return v;
  }
  return undefined;
}

export default function RecomendedMobileData({ onRecomPress }) {
  const scrollX = React.useRef(new Animated.Value(0)).current;
  const [visibleWidth, setVisibleWidth] = React.useState(0);
  const [contentWidth, setContentWidth] = React.useState(0);

  const CARD_MAX = 150;
  const CARD_MIN = 110;
  const CARD_FRACTION = 0.48;
  const ITEM_SPACING = 10;

  // usage: pass operatorName and debug flag
  const { bundles = [], loading, error } = useRecomData("MTN", true);

  const cardWidth = React.useMemo(() => {
    if (!visibleWidth) return CARD_MAX;
    const usable = Math.max(visibleWidth - 20, 0);
    return Math.floor(
      Math.min(CARD_MAX, Math.max(CARD_MIN, usable * CARD_FRACTION))
    );
  }, [visibleWidth]);

  const preparedData = React.useMemo(
    () =>
      (bundles || []).map((b, i) => {
        const id = String(coalesce(b && b.id, i));
        const price =
          String(coalesce(b && b.price, b && b.amount, b && b.rawValue, "")) ||
          "";
        const quota =
          b && b.quota != null
            ? String(b.quota)
            : b && b.volume != null
            ? `${b.volume}${b.size ? ` ${b.size}` : ""}`
            : "";
        const duration =
          String(coalesce(b && b.duration, b && b.day, "")) || "";
        const stockleft =
          String(coalesce(b && b.stockleft, b && b.stock, "")) || "";
        const title = String(
          coalesce(b && b.title, b && b.label, quota, `Plan ${id}`)
        );

        return { ...(b || {}), id, price, quota, duration, stockleft, title };
      }),
    [bundles]
  );

  const renderItem = React.useCallback(
    ({ item }) => (
      <RecomCard
        item={item}
        width={cardWidth}
        spacing={ITEM_SPACING}
        onPress={() => onRecomPress?.(item)}
      />
    ),
    [cardWidth, onRecomPress]
  );

  const TRACK_HORIZONTAL_PADDING = 10;
  const contentContainerStyle = React.useMemo(() => {
    return {
      paddingHorizontal: TRACK_HORIZONTAL_PADDING,
      paddingRight:
        TRACK_HORIZONTAL_PADDING +
        Math.max(0, Math.round((visibleWidth - cardWidth) * 0.06)),
    };
  }, [visibleWidth, cardWidth]);

  return (
    <ThemedCard style={styles.recomWrapper}>
      <AmountHeader title="Recommended for you" />
      <Spacer height={4} />

      {loading ? (
        <View
          style={{
            padding: 16,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <View
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            setVisibleWidth(w);
          }}
        >
          <AnimatedFlatList
            data={preparedData}
            keyExtractor={(item, index) =>
              item.id ? String(item.id) : String(index)
            }
            renderItem={renderItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            onContentSizeChange={(w, h) => setContentWidth(w)}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              {
                useNativeDriver: true,
              }
            )}
            scrollEventThrottle={16}
            contentContainerStyle={contentContainerStyle}
            ListEmptyComponent={() => (
              <View style={{ padding: 16 }}>
                <ThemedText>No recommended bundles available</ThemedText>
              </View>
            )}
          />

          <TrackScrollbar
            scrollX={scrollX}
            visibleWidth={visibleWidth}
            contentWidth={contentWidth}
          />
        </View>
      )}

      {error ? <Spacer height={6} /> : null}
    </ThemedCard>
  );
}
