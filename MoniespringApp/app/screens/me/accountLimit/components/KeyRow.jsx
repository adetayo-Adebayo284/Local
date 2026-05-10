import React from "react";
import { View } from "react-native";
import ThemedText from "../../../../components/themedui/ThemedText";
import styles from "../styles/style";

const KeyRow = ({ label, value }) => (
  <View style={styles.keyRow}>
    <ThemedText style={styles.keyLabel}>{label}</ThemedText>
    <ThemedText style={styles.keyValue}>{value}</ThemedText>
  </View>
);

export default KeyRow;
