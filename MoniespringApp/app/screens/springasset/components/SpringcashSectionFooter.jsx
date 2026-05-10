// SpringcashSectionFooter.jsx
import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useThemeColors } from "../../../context/useThemeColors";


const SpringcashSectionFooter = ({ sectionTitle, sectionData, visible }) => {
  const theme = useThemeColors();
  const totalItems = sectionData?.length || 0;

  if (!totalItems || totalItems === 0) return null;
  if (visible >= totalItems) return null;

  return (
    <View
      style={{
        padding: 10,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
      }}
    >
      <ActivityIndicator size="small" color={theme.constColor} />
      <View style={{ width: 8 }} />
      <Text style={{ color: theme.constColor, fontSize: 13 }}>
        Loading more...
      </Text>
    </View>
  );
};

export default SpringcashSectionFooter;
