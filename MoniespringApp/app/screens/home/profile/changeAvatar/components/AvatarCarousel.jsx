import React, { useRef, useMemo } from "react";
import { View, Animated, Platform, useWindowDimensions } from "react-native";
import AvatarItem from "./AvatarItem";
import DotBar from "./DotBar";
import { computeSnapOffsets } from "../utils/AvatarUtils";
import styles from "../styles/styles";
const DEFAULT_AVATAR = require("../../../../../../assets/images/avatard/default.png");

const AvatarCarousel = ({
  data = [],
  onPressItem = () => {},
  itemSize = 72,
  spacing = 16,
  centerFirstItem = true,
  imageResizeMode = "cover",
  vPadding = 0,
  showDots = false,
  dotsHeight = 0,
  containerStyle = {},
  snap = true,
  contentPadding = 10,
  maxScale = 1.02,
  activeBg,
  inactiveBg,
  loadingItemId = null,
  selectedItemId = null,
  isUploading = false,
}) => {
  const { width } = useWindowDimensions();
  const SNAP_INTERVAL = itemSize + spacing;

  const visiblePadding = centerFirstItem
    ? Math.max((width - itemSize) / 2, 0)
    : contentPadding;

  const rightExtra = Math.round(Math.max(0, (width - itemSize) * 0.06));
  const scaleBuffer = Math.ceil(Math.max(0, (maxScale - 1) * itemSize)) + 6;

  const containerHeight = Math.round(
    itemSize + (showDots ? dotsHeight : 0) + vPadding * 2 + scaleBuffer
  );

  const scrollX = useRef(new Animated.Value(0)).current;
  const listRef = useRef(null);

  const snapOffsets = useMemo(
    () => computeSnapOffsets(data, SNAP_INTERVAL, visiblePadding),
    [data, SNAP_INTERVAL, visiblePadding]
  );

  const decelerationRate = snap ? "fast" : "normal";

  const listContentStyle = {
    paddingLeft: visiblePadding,
    paddingRight: visiblePadding + rightExtra,
    alignItems: "center",
    paddingBottom: showDots
      ? Math.round(dotsHeight + scaleBuffer + 6)
      : scaleBuffer,
  };

  return (
    <View
      style={[
        styles.container,
        { height: containerHeight, paddingVertical: vPadding },
        containerStyle,
      ]}
    >
      <Animated.FlatList
        ref={listRef}
        data={data}
        horizontal
        keyExtractor={(it, idx) => (it?.id ? String(it.id) : String(idx))}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={listContentStyle}
        renderItem={({ item, index }) => (
          <AvatarItem
            item={item}
            index={index}
            itemSize={itemSize}
            spacing={spacing}
            scrollX={scrollX}
            snapOffsets={snapOffsets}
            visiblePadding={visiblePadding}
            SNAP_INTERVAL={SNAP_INTERVAL}
            maxScale={maxScale}
            inactiveBg={inactiveBg}
            activeBg={activeBg}
            imageResizeMode={imageResizeMode}
            onPressItem={onPressItem}
            snap={snap}
            listRef={listRef}
            fallbackImage={DEFAULT_AVATAR}
            isLoading={String(item.id) === String(loadingItemId)}
            isSelected={String(item.id) === String(selectedItemId)}
            isUploading={isUploading}
          />
        )}
        decelerationRate={decelerationRate}
        {...(snap
          ? {
              snapToOffsets: snapOffsets,
              snapToAlignment: "start",
            }
          : {})}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        style={{ height: itemSize + scaleBuffer }}
        initialNumToRender={6}
        removeClippedSubviews={false}
        alwaysBounceHorizontal={Platform.OS === "ios"}
      />

      {showDots && dotsHeight > 0 && (
        <DotBar
          data={data}
          scrollX={scrollX}
          SNAP_INTERVAL={SNAP_INTERVAL}
          activeBg={activeBg}
          dotsHeight={dotsHeight}
        />
      )}
    </View>
  );
};

export default React.memo(AvatarCarousel);
