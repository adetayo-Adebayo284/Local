// components/MoreServiceItem.js
import React from "react";
import { View, Image, TouchableOpacity } from "react-native";
import { GlobalStyles } from "../../constants/Colors";
import ThemedIcons from "../themedui/ThemedIcons";
import ThemedGray from "../themedui/ThemedGray";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";

export const RightArrow =
  "M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z";

const MoreServiceItem = ({ title, description, icon, onPress }) => {
  const theme = useThemeColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.itemContainer, { backgroundColor: theme.bgPrimary }, GlobalStyles.borderadius]}
    >
      <View style={styles.leftSection}>
        <View
          style={[styles.iconWrapper, { backgroundColor: theme.bgSecondary }]}
        >
          <Image source={icon} style={styles.icon} resizeMode="contain" />
        </View>
        <View style={styles.textContainer}>
          <ThemedText style={styles.title}>{title}</ThemedText>
          <ThemedGray style={styles.description}>{description}</ThemedGray>
        </View>
      </View>

      <ThemedIcons
        pathData={RightArrow}
        size={16}
        strokeWidth={0}
        color="#9e98b3"
        style={{
          marginLeft: 4,
          transform: [{ rotate: "180deg" }, { translateY: -3 }],
        }}
      />
    </TouchableOpacity>
  );
};

const styles = {
  itemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    marginBottom: 10,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrapper: {
    padding: 10,
    borderRadius: 6,
    height: 35,
    width: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    width: 25,
    height: 25,
  },
  textContainer: {
    marginLeft: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: "500",
  },
  description: {
    fontSize: 12,
    marginTop: 5,
  },
  arrowIcon: {
    width: 20,
    height: 20,
  },
};

export default MoreServiceItem;
