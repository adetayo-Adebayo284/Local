import React, { useState, useCallback } from "react";
import { View, SectionList, RefreshControl } from "react-native";
import { GlobalStyles } from "../../constants/Colors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import SpringAssetCard from "./components/SpringAssetCard";
import { CardIn } from "../../components/icons/tabicons/Tabicons";
import { useWalletBalance } from "../../Redux/hooks/useWalletBalance";
import { Colors } from "../../constants/Colors";

const SpringAssets = () => {
  const {
    loading,
    mainBalance,
    refreshBalance,
    springCash,
    isConnected,
    walletError,
  } = useWalletBalance();

  const safeMainBalance = isConnected && !walletError ? mainBalance : "N/A";
  const safeSpringCash = isConnected && !walletError ? springCash : "N/A";

  const cards = [
    {
      id: "wallet",
      title: "Wallet",
      amount: safeMainBalance,
      icon: <CardIn size={18} />,
      screen: "SpringTotalAsset",
    },
    {
      id: "springcash",
      title: "Springcash",
      amount: safeSpringCash,
      icon: (
        <MaterialCommunityIcons
          name="piggy-bank-outline"
          size={18}
          color={Colors.primary}
        />
      ),
      screen: "SpringCashHistory",
      params: { fromAsset: true },
    },
  ];

  const sections = [
    {
      title: "assets",
      data: [
        {
          key: "asset-card",
          component: (
            <SpringAssetCard balance={safeMainBalance} cards={cards} />
          ),
        },
      ],
    },
  ];

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.key}
      renderItem={({ item }) => (
        <View style={{ marginVertical: 8 }}>{item.component}</View>
      )}
      renderSectionHeader={() => null}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={GlobalStyles.allContainer}
      refreshing={loading}
      onRefresh={refreshBalance}
    />
  );
};

export default SpringAssets;
