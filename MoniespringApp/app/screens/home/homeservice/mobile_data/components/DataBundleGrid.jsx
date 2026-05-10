import React, { memo, useCallback } from "react";
import { View, FlatList, Keyboard } from "react-native";
import DataBundleCard from "./DataBundleCard";
import styles from "../styles/DataBundleStyle";

const DataBundleGrid = ({ pageWidth, tab, data, onPress, onLabelPress }) => {
  const renderItem = useCallback(
    ({ item }) => {
      const handlePress = () => {
        Keyboard.dismiss();
        onPress?.(item);
      };
      const handleLabel = () => onLabelPress?.(item);

      return (
        <DataBundleCard
          item={item}
          onPress={handlePress}
          labelIcon={item.labelIcon}
          onLabelPress={handleLabel}
        />
      );
    },
    [onPress, onLabelPress]
  );

  return (
    <View style={{ width: pageWidth }}>
      <FlatList
        key={tab}
        data={data}
        keyExtractor={(i) => i.id}
        numColumns={3}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        columnWrapperStyle={{ justifyContent: "flex-start" }}
        contentContainerStyle={styles.grid}
        renderItem={renderItem}
        keyboardShouldPersistTaps="always"
      />
    </View>
  );
};

export default memo(DataBundleGrid);
