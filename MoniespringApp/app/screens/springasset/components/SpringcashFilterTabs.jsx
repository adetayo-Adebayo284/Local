// components/springcash/FilterTabs.jsx
import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import ThemedGray from "../../../components/themedui/ThemedGray";
import styles from "../styles/SpringHisStyle";

export default function SpringcashFilterTabs({
  filter,
  setFilter,
  tabs = ["All", "Inflows", "Outflows"],
  style,
}) {
  return (
    <View style={[styles.filterTabs, style]}>
      {tabs.map((tab) => {
        const active = filter === tab;
        return (
          <Pressable
            key={tab}
            onPress={() => setFilter(tab)}
            style={[styles.tab, active && styles.tabActive]}
          >
            <ThemedGray
              style={[styles.tabText, active && styles.tabTextActive]}
            >
              {tab}
            </ThemedGray>
          </Pressable>
        );
      })}
    </View>
  );
}
