import React, { useCallback, useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from "react-native";
import { Colors } from "../../../../../constants/Colors";
import { ChecksmallIc } from "../../../../../components/icons/globalicons/ExtraIcons";
import ThemedText from "../../../../../components/themedui/ThemedText";

const AnimatedImage = Animated.Image;

const AvatarItem = ({
  item,
  index,
  itemSize,
  spacing,
  scrollX,
  snapOffsets,
  visiblePadding,
  SNAP_INTERVAL,
  maxScale,
  inactiveBg = "#9E98B3",
  activeBg = Colors.primary,
  imageResizeMode = "cover",
  onPressItem,
  snap,
  listRef,
  fallbackImage = null,
  isLoading = false,
  isSelected = false,
    isUploading = false,
}) => {
  const [imgSource, setImgSource] = useState(() => {
    if (item?.src) return item.src;
    if (item?.uri) return { uri: item.uri };
    return null;
  });
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    if (item?.src) {
      setImgSource(item.src);
      setErrored(false);
    } else if (item?.uri) {
      setImgSource({ uri: item.uri });
      setErrored(false);
    } else {
      setImgSource(null);
      setErrored(false);
    }
  }, [item?.src, item?.uri]);

  const inputRange = [
    (index - 2) * SNAP_INTERVAL,
    (index - 1) * SNAP_INTERVAL,
    index * SNAP_INTERVAL,
    (index + 1) * SNAP_INTERVAL,
    (index + 2) * SNAP_INTERVAL,
  ];

  // keep scale animation based on scrollX (we still want the zoom effect)
  const scale = scrollX.interpolate({
    inputRange,
    outputRange: [0.96, 0.98, maxScale, 0.98, 0.96],
    extrapolate: "clamp",
  });

  const handlePress = useCallback(() => {
    // short-circuit immediately if this item (or global upload) is busy
    if (isLoading || isUploading) return;

    // then do UI work (scroll) and fire the action
    if (snap) {
      const target =
        snapOffsets[index] ??
        Math.max(index * SNAP_INTERVAL - visiblePadding, 0);
      listRef.current?.scrollToOffset({ offset: target, animated: true });
    }

    onPressItem(item);
  }, [
    index,
    listRef,
    onPressItem,
    snap,
    snapOffsets,
    visiblePadding,
    SNAP_INTERVAL,
    item,
    isLoading,
    isUploading, 
  ]);

  const onImageError = useCallback(
    (e) => {
      console.warn(
        "Avatar load failed, using fallback:",
        item?.id,
        e?.nativeEvent
      );
      setErrored(true);
      if (fallbackImage) setImgSource(fallbackImage);
      else setImgSource(null);
    },
    [fallbackImage, item?.id]
  );

  const onImageLoad = useCallback(() => {
    setErrored(false);
  }, []);

  const renderInitials = () => {
    const name = item?.name || item?.label || "";
    const initials = name
      .split(" ")
      .map((s) => s.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase();
    return (
      <View
        style={{
          width: "100%",
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ThemedText style={{ fontWeight: "700" }}>{initials || ""}</ThemedText>
      </View>
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      style={{ marginRight: spacing }}
    >
      <Animated.View
        style={{
          width: itemSize,
          height: itemSize,
          transform: [{ scale }],
          // removed animated opacity from scroll — we want consistent opacity
          justifyContent: "center",
          alignItems: "center",
          marginTop: itemSize * 0.5,
        }}
      >
        <View
          style={{
            width: itemSize,
            height: itemSize,
            borderRadius: itemSize / 2,
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            backgroundColor: inactiveBg,
          }}
        >
          {/* image or initials */}
          {imgSource ? (
            <AnimatedImage
              source={imgSource}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: itemSize / 2,
              }}
              resizeMode={imageResizeMode}
              onError={onImageError}
              onLoad={onImageLoad}
            />
          ) : (
            renderInitials()
          )}

          {/* loading overlay */}
          {isLoading && (
            <View
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "rgba(255,255,255,0.33)",
              }}
            >
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          )}

          {isSelected && !isLoading && (
            <View
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "rgba(255,255,255,0.4)",
              }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 14,

                  backgroundColor: "rgba(255,255,255,0.7)",
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: Colors.primary,
                }}
              >
                <ChecksmallIc />
              </View>
            </View>
          )}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default React.memo(AvatarItem);
