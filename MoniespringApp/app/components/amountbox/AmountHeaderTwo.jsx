import React from "react";
import { View, StyleSheet } from "react-native";
import AmountHeader from "./AmountHeader";

const AmountHeaderTwo = ({
  leftTitle = "",
  rightTitle = "",
  rightGray = false,
  leftMaxWidth = "65%",
  rightMaxWidth = "65%",
  style,
}) => {
  return (
    <View style={[styles.row, style]}>
      {/* LEFT HEADER */}
      <AmountHeader
        title={leftTitle}
        maxWidth={leftMaxWidth}
        style={styles.left}
      />

      {/* RIGHT HEADER */}
      <AmountHeader
        title={rightTitle}
        tg={rightGray}
        maxWidth={rightMaxWidth}
        style={styles.right}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: {
    flex: 1,
  },
  right: {
    flex: 0,
    textAlign: "right",
  },
});

export default AmountHeaderTwo;
