import React from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import { useThemeColors } from "../../../context/useThemeColors";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";

import useDailyRewards, {
  DAYS_CONFIG,
} from "../dailyRewards/hooks/useDailyRewards";
import DaysRow from "../dailyRewards/components/DaysRow";

/**
 * Container that uses the extracted hook and presentational components
 * NOTE: component name and filename preserved as DailyReward per your request
 */
export default function DailyReward() {
  const theme = useThemeColors();
  const { width } = useWindowDimensions();

  // layout math from original
  const cardOuterWidth = Math.floor(width * 0.95);
  const cardInnerWidth = Math.max(0, cardOuterWidth - 40);
  const GAP = 10;
  const FIRST_ROW_COUNT = 5;

  let computedTile = Math.floor(
    (cardInnerWidth - GAP * (FIRST_ROW_COUNT - 1)) / FIRST_ROW_COUNT
  );
  const TILE_MIN = 48;
  const TILE_MAX = 80;
  const tileWidth = Math.max(TILE_MIN, Math.min(TILE_MAX, computedTile));
  const remainingWidth = Math.max(TILE_MIN, cardInnerWidth - tileWidth - GAP);

  const {
    items,
    loading,
    claimLoading,
    isTodayClaimed,
    points,
    claimOne,
    todayIndex,
  } = useDailyRewards();

  const effectiveItems =
    items && items.length === DAYS_CONFIG.length
      ? items
      : (function fallback() {
          const jsDay = new Date().getDay();
          const tIdx = (jsDay + 6) % 7;
          return DAYS_CONFIG.map((d, idx) => {
            let status = "upcoming";
            if (idx === 0) status = "missed";
            else if (idx < tIdx) status = "missed";
            else if (idx === tIdx) status = "available";
            return { ...d, status };
          });
        })();

  const firstRow = effectiveItems.slice(0, FIRST_ROW_COUNT);
  const secondRow = effectiveItems.slice(FIRST_ROW_COUNT);
  const clearTodayClaim = async () => {
    const todayKey = formatISODateKey(new Date());
    const userKey = `${STORAGE_PREFIX}${usersDocId ?? "anon"}_${todayKey}`;
    await AsyncStorage.removeItem(userKey);
    setIsTodayClaimed(false);
    setItems(buildDaysConfig(todayIndex, {}, ""));
  };

  return (
    <ThemedCard style={styles.container}>
      <View style={styles.card}>
        {loading ? (
          <View
            style={{
              height: 170,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator size="small" color={theme.constColor} />
          </View>
        ) : (
          <>
            <View style={styles.headerRow}>
              <ThemedText style={styles.smallTitle}>
                Daily Claim{" "}
                <ThemedText style={styles.points}>
                  {Number(points || 0).toFixed(2)}
                </ThemedText>
              </ThemedText>
            </View>

            {/* FIRST ROW */}
            <View style={[styles.row, { width: cardInnerWidth }]}>
              <DaysRow
                rowItems={firstRow}
                startIndex={0}
                tileWidth={tileWidth}
                remainingWidth={remainingWidth}
                gap={GAP}
                isSecondRow={false}
              />
            </View>

            {/* SECOND ROW */}
            <View
              style={[
                styles.row,
                {
                  width: cardInnerWidth,
                  marginTop: 12,
                  justifyContent: "flex-start",
                },
              ]}
            >
              <DaysRow
                rowItems={secondRow}
                startIndex={FIRST_ROW_COUNT}
                tileWidth={tileWidth}
                remainingWidth={remainingWidth}
                gap={GAP}
                isSecondRow={true}
              />
            </View>

            <View style={{ marginTop: 14 }}>
              <ThemedBtn
                title={
                  claimLoading
                    ? "..."
                    : isTodayClaimed
                    ? "Claimed"
                    : "Claim Now"
                }
                onPress={claimOne}
                paddingVertical={spacing.pV10 || 6}
                loading={claimLoading}
                disabled={isTodayClaimed}
                disabledOpacity={0.6}
              />

              <ThemedBtn title={"clear"} onPress={clearTodayClaim} />
            </View>
          </>
        )}
      </View>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    padding: spacing.pH10,
  },
  card: {
    // keep wrapper styling minimal so ThemedCard can apply its own bg
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  smallTitle: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginBottom: 6,
  },
  points: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
});
