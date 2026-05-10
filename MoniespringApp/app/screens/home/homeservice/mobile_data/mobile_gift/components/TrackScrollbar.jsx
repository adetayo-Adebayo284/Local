import React from "react";
import { View, Animated } from "react-native";
import styles from "../../styles/DataBundleStyle";

function TrackScrollbar({ scrollX, visibleWidth, contentWidth }) {
  const TRACK_HORIZONTAL_PADDING = 10;
  const fullTrackAvailable = Math.max(
    0,
    visibleWidth - TRACK_HORIZONTAL_PADDING * 2
  );
  const DESIRED_TRACK_MAX = 120;
  const desiredTrackWidth = Math.min(DESIRED_TRACK_MAX, fullTrackAvailable);

  const minThumbWidth = 24;

  const thumbWidth = React.useMemo(() => {
    return contentWidth > 0 && visibleWidth > 0
      ? Math.max(
          (visibleWidth / contentWidth) * desiredTrackWidth,
          minThumbWidth
        )
      : minThumbWidth;
  }, [contentWidth, visibleWidth, desiredTrackWidth]);

  const maxScroll = Math.max(contentWidth - visibleWidth, 1);
  const maxTranslateX = Math.max(desiredTrackWidth - thumbWidth, 0);

  // interpolate returns an Animated node — memoize so it doesn't re-create each render
  const translateX = React.useMemo(() => {
    return scrollX.interpolate({
      inputRange: [0, maxScroll],
      outputRange: [0, maxTranslateX],
      extrapolate: "clamp",
    });
  }, [maxScroll, maxTranslateX, scrollX]);

  const showTrack = React.useMemo(
    () => contentWidth > visibleWidth + 1,
    [contentWidth, visibleWidth]
  );

  if (!showTrack) return null;

  return (
    <View style={[styles.trackContainerCentered]}>
      <View style={[styles.trackShort, { width: desiredTrackWidth }]}>
        <Animated.View
          style={[
            styles.thumb,
            { width: thumbWidth, transform: [{ translateX }] },
          ]}
        />
      </View>
    </View>
  );
}

export default TrackScrollbar;
