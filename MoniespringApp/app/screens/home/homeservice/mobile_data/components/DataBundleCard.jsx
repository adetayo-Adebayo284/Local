import React from "react";
import { View, Pressable } from "react-native";
import ThemedView from "../../../../../components/themedui/ThemedView";
import ThemedGray from "../../../../../components/themedui/ThemedGray";
import ThemedText from "../../../../../components/themedui/ThemedText";
import { InfoIc } from "../../../../../components/icons/IconsMap";
import styles from "../styles/DataBundleStyle";
import { useThemeColors } from "../../../../../context/useThemeColors";
import { PriceFormat } from "../../../../../components/amountbox/utils/PhoneUtils";

const DataBundleCard = ({ item, onPress, labelIcon, onLabelPress }) => {
  const theme = useThemeColors();

  const showLabelIcon = Boolean(item?.labelIcon || labelIcon);
  const bottomBg = item?.label ? theme.tint : undefined;

  const handleIconPress = () => {
    if (typeof onLabelPress === "function") {
      onLabelPress(item);
    } else {
    }
  };

  return (
    <View style={{ flex: 1 / 3 }}>
      <ThemedView style={styles.card}>
        {/* Top content clickable as grid item */}
        <Pressable onPress={() => onPress?.(item)} style={{ flex: 1 }}>
          <View style={styles.cardContent}>
            <ThemedGray style={styles.cardDay}>{item.day}</ThemedGray>

            <View style={styles.volumeWrap}>
              <ThemedText style={styles.volume}>{item.volume}</ThemedText>
              <ThemedText style={styles.size}>{item.size}</ThemedText>
            </View>

         
            <ThemedText style={styles.amount}>
              ₦{PriceFormat(item.price)}
            </ThemedText>

            
            <ThemedGray style={styles.cashback}>
              {item.cashback ? `${PriceFormat(item.cashback)} cashback` : ""}
            </ThemedGray>
          </View>
        </Pressable>

        {/* Bottom bar clickable separately */}
        {(item?.label || showLabelIcon) && (
          <Pressable
            onPress={handleIconPress}
            style={[
              styles.cardBottom,
              bottomBg ? { backgroundColor: bottomBg } : null,
            ]}
          >
            {item?.label ? (
              <ThemedGray style={styles.label}>{item.label}</ThemedGray>
            ) : (
              <View />
            )}

            {showLabelIcon && <InfoIc size={10} />}
          </Pressable>
        )}
      </ThemedView>
    </View>
  );
};

export default DataBundleCard;
