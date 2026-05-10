import React, { memo } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import FontSizes from "../../../constants/FontSize";
import EditDash from "../../icons/EditDash";

const ProfItemBtn = ({
  title,
  value,
  onEditPress,
  showArrow = true,
  isEditable,
}) => {
  return (
    <View style={styles.item}>
      <View style={styles.itemContent}>
        <ThemedText style={styles.title}>{title}</ThemedText>
      </View>
      <View style={styles.valueBox}>
        {value ? <ThemedGray style={styles.value}>{value}</ThemedGray> : null}
        {showArrow && isEditable && (
          <Pressable onPress={onEditPress}>
            <EditDash size={12} />
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  itemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  valueBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  value: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    marginRight: 8,
  },
});

export default memo(ProfItemBtn);
