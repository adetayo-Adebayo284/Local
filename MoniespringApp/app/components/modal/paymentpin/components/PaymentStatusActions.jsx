import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useThemeColors } from "../../../../context/useThemeColors";
import { spacing } from "../../../../utils/responsive/Spacing";
import ThemedText from "../../../themedui/ThemedText";
import FontSizes from "../../../../constants/FontSize";

const PaymentStatusActions = ({ actions = [] }) => {
  const theme = useThemeColors();

  const getCardWidth = (count) => {
    return count === 1 ? "100%" : "48%";
  };

  return (
    <View style={styles.container}>
      {actions.map((item, index) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.card,
            {
              backgroundColor: theme.bgPrimary,
              width: getCardWidth(actions.length),
            },
          ]}
          activeOpacity={0.7}
          onPress={item.onPress}
        >
          {item.icon}
          <ThemedText style={styles.label}>{item.label}</ThemedText>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
  },
  card: {
    aspectRatio: 1.6,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  label: {
    marginTop: 8,
    fontSize: FontSizes.xs,
    textAlign: "center",
  },
});

export default PaymentStatusActions;
