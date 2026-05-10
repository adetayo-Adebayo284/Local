import React, { useRef } from "react";
import { View, FlatList, Dimensions } from "react-native";
import { spacing } from "../../utils/responsive/Spacing";
import { useThemeColors } from "../../context/useThemeColors";
import styles from "./styles/AdsStyle";

import AdsCardItem from "./components/AdsCardItem";
import AdsPaginationDots from "./components/AdsPaginationDots";
import useAdsCarouselIndex from "./hooks/useAdsCarouselIndex";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.85);
const SPACING = 3;


const DATA = [
  {
    id: "1",
    title: "Share the Love",
    description: "Invite friends, earn 500 Springpoints each!",
    pressable: true,
    onPress: (item) => console.log("Pressed 1", item.id),
    imagePosition: "left",
  },
  {
    id: "2",
    title: "Airtime is a Love Language",
    description: "Call your friends & show them that you love them today",
    pressable: false,
    imagePosition: "right",
    cardBackground: "#FADDDF",
    titleColor: "#585083",
    image: require("../../../assets/images/iconlist/airlove.png"),
  },
  {
    id: "3",
    title: "Blue card",
    description: "Example content",
    pressable: false,
    imagePosition: "left",
  },
  {
    id: "4",
    title: "Green card",
    description: "More info",
    pressable: true,
    onPress: (item) => console.log("Pressed 4", item.id),
  },
];

export default function AdsCarousel({
  title = "Share the Love",
  description = "Invite friends and earn 500 Springpoints for each one who joins!",
  image = require("../../../assets/images/iconlist/inviteBg.webp"),
  pressable,
  onPress,
  pagination = true,
  imagePosition = "left",
  cardBackground,
  titleColor,
}) {
  const listRef = useRef(null);
  const theme = useThemeColors();

  // Hook for index & scrolling logic
  const { activeIndex, onMomentumScrollEnd } = useAdsCarouselIndex(
    listRef,
    CARD_WIDTH,
    SPACING
  );

  const getItemLayout = (_, index) => ({
    length: CARD_WIDTH + SPACING,
    offset: (CARD_WIDTH + SPACING) * index,
    index,
  });

  return (
    <View>
      <FlatList
        ref={listRef}
        data={DATA}
        horizontal
        keyExtractor={(i) => i.id}
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + SPACING}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 0 }}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={getItemLayout}
        renderItem={({ item, index }) => (
          <AdsCardItem
            item={item}
            index={index}
            cardWidth={CARD_WIDTH}
            pressableProp={pressable}
            onPressProp={onPress}
            imageProp={image}
            imagePositionProp={imagePosition}
            cardBackgroundProp={cardBackground}
            titleColorProp={titleColor}
            theme={theme}
            styles={styles}
          />
        )}
      />

      {pagination && (
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: "center",
            marginBottom: spacing.pV6,
          }}
        >
          <AdsPaginationDots
            activeIndex={activeIndex}
            total={DATA.length}
            styles={styles}
          />
        </View>
      )}
    </View>
  );
}
