import React, { useState, useRef } from "react";
import { View, PanResponder, TouchableOpacity } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { Colors } from "../../../../constants/Colors";
import AmountHeader from "../../../../components/amountbox/AmountHeader";
import ThemedGray from "../../../../components/themedui/ThemedGray";

import styles from "../styles/FeedbackTypeStyle";

export default function FeedBackRatingStar({ onRatingChange }) {
  const totalStars = 6;
  const [rating, setRating] = useState(0);
  const layoutRef = useRef({ x: 0, width: 0 });

  const updateRating = (value) => {
    setRating(value);
    if (onRatingChange) {
      onRatingChange(value);
    }
  };

  const ratingFromPageX = (pageX) => {
    const { x, width } = layoutRef.current;
    if (width <= 0) return 0;
    let relX = pageX - x;
    if (relX <= 0) return 0;
    if (relX >= width) return totalStars;
    const starWidth = width / totalStars;
    return Math.ceil(relX / starWidth);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) =>
        updateRating(ratingFromPageX(evt.nativeEvent.pageX)),
      onPanResponderMove: (evt) =>
        updateRating(ratingFromPageX(evt.nativeEvent.pageX)),
    })
  ).current;

  return (
    <>
      <AmountHeader title="Drag or tap to rate" style={styles.ratingheader} />
      <View
        style={styles.descHeaderRow}
        onLayout={(e) => {
          const { x, width } = e.nativeEvent.layout;
          layoutRef.current = { x, width };
        }}
        {...panResponder.panHandlers}
      >
        <View style={styles.starRow}>
          {[...Array(totalStars)].map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => updateRating(i + 1)}
              activeOpacity={0.7}
              style={styles.touchable}
            >
              <FontAwesome
                name={i < rating ? "star" : "star-o"}
                size={22}
                color={Colors.primary}
              />
            </TouchableOpacity>
          ))}
        </View>
        <ThemedGray style={styles.ratingstarvalue}>
          {rating} / {totalStars}
        </ThemedGray>
      </View>
    </>
  );
}
