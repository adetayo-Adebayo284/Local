// components/MoreServiceItem.js
import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { GlobalStyles } from "../../constants/Colors";
import ThemedGray from "../themedui/ThemedGray";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";
import RightAr from "../icons/seticons/RightAr";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";

const MoreServiceItem = ({
  title,
  description,
  iconComponent: IconComponent,
  onPress,
}) => {
  const theme = useThemeColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.itemContainer,
        { backgroundColor: theme.bgPrimary },
        GlobalStyles.borderadius,
      ]}
    >
      <View style={styles.leftSection}>
        {IconComponent && (
          <View style={[styles.iconWrapper, { backgroundColor: theme.tint }]}>
            <IconComponent />
          </View>
        )}
        <View style={styles.textContainer}>
          <ThemedText style={styles.title}>{title}</ThemedText>
          {description && (
            <ThemedGray style={styles.description}>{description}</ThemedGray>
          )}
        </View>
      </View>

      <RightAr color={theme.constColor} size={16} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.pH10,
    marginBottom: 10,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrapper: {
    borderRadius: 10,
    height: 35,
    width: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  textContainer: {
    marginLeft: 10,
  },
  title: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  description: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    marginTop: 5,
  },
});

export default MoreServiceItem;
