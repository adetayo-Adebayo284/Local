import React from "react";
import { View, Pressable, Image } from "react-native";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedText from "../../themedui/ThemedText";
import { Colors } from "../../../constants/Colors";

export default function AdsCardItem({
  item,
  index,
  cardWidth,
  pressableProp,
  onPressProp,
  imageProp,
  imagePositionProp,
  cardBackgroundProp,
  titleColorProp,
  theme,
  styles,
}) {
  const itemPressable =
    typeof item.pressable === "boolean" ? item.pressable : pressableProp;

  const itemOnPress =
    typeof item.onPress === "function" ? item.onPress : onPressProp;

  const handlePress = () => {
    if (!itemPressable || typeof itemOnPress !== "function") return;
    itemOnPress(item);
  };

  const itemImage = item.image ?? imageProp;
  const itemImagePosition = item.imagePosition ?? imagePositionProp;
  const itemCardBackground =
    item.cardBackground ?? cardBackgroundProp ?? theme.tint;
  const itemTitleColor = item.titleColor ?? titleColorProp ?? Colors.primary;

  return (
    <Pressable
      disabled={!itemPressable}
      onPress={handlePress}
      style={({ pressed }) => [
        {
          opacity: pressed && itemPressable ? 0.7 : 1,
          width: cardWidth,
          marginHorizontal: 3,
        },
      ]}
    >
      <ThemedCard
        style={[styles.card, { backgroundColor: itemCardBackground }]}
      >
        <View style={styles.content}>
          {itemImagePosition === "left" && (
            <Image
              source={itemImage}
              style={[styles.icon, { marginRight: 12 }]}
            />
          )}

          <View style={styles.textContainer}>
            <ThemedText style={[styles.title, { color: itemTitleColor }]}>
              {item.title}
            </ThemedText>
            <ThemedText style={styles.subtitle}>{item.description}</ThemedText>
          </View>

          {itemImagePosition === "right" && (
            <Image
              source={itemImage}
              style={[styles.icon, { marginLeft: 12 }]}
            />
          )}
        </View>
      </ThemedCard>
    </Pressable>
  );
}
