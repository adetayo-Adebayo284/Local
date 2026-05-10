import React, { memo } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import ThemedText from "../../../../components/themedui/ThemedText";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import FontSizes from "../../../../constants/FontSize";
import EditDash from "../../../../components/icons/EditDash";
import { spacing } from "../../../../utils/responsive/Spacing";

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
          <Pressable
            onPress={onEditPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <EditDash size={14} />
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
    paddingVertical: spacing.pV14,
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
