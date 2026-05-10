import { View, TouchableOpacity, Image, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { GlobalStyles } from "../../constants/Colors";
import ThemedCard from "../themedui/ThemedCard";
import ThemedText from "../themedui/ThemedText";
import ThemedView from "../themedui/ThemedView";
import pagedServices from "../../../assets/data/HomeService.json";
import transactionData from "../../../assets/data/transactionBox.json";
import React, { useState, useEffect, memo } from "react";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";
import AnimatedEntryView from "../animations/AnimatedEntryView";
// Flatten main services

// Flatten main services
const coreServices = pagedServices.flatMap((page) => page.items || []);

// Map transactionData to service items for HomeMore
const transactionServices = transactionData.map((t) => ({
  id: t.id + 100,
  label: t.title,
  iconUrl: "",
  screen: t.nav || "",
  categories: ["Transfer"],
}));

// Placeholder for missing icons
const placeholder = require("../../../assets/images/iconlist/placeholder.png");

// Combine both sets for HomeMore only
const services = [...coreServices, ...transactionServices];

// Define all sections in order
const ALL_SECTIONS = [
  "Recently Used",
  "Finance",
  "Bills Payment",
  "Transfer",
  "Reward",
  "Other",
];

// Map transaction icons locally
const getLocalIcon = (label) => {
  switch (label) {
    case "To Bank":
    case "toBank":
      return require("../../../assets/images/iconlist/toBank.png");
    case "To Moniespring":
    case "toMoniespring":
      return require("../../../assets/images/iconlist/toMoniespring.png");
    case "Fund Wallet":
    case "fundWallet":
      return require("../../../assets/images/iconlist/fundWallet.png");
    default:
      return placeholder;
  }
};

const HomeMoreItems = () => {
  const navigation = useNavigation();
  const [recentlyUsed, setRecentlyUsed] = useState([]);
  const [sectionsData, setSectionsData] = useState({});

  // Load recently used and build sections immediately
  useEffect(() => {
    const loadData = async () => {
      const json = await AsyncStorage.getItem("recentServices");
      const parsed = json ? JSON.parse(json) : [];

      const map = ALL_SECTIONS.reduce((acc, section) => {
        if (section === "Recently Used") {
          acc[section] = parsed
            .map((id) => services.find((s) => s.id === id))
            .filter(Boolean);
        } else {
          acc[section] = services.filter(
            (s) => Array.isArray(s.categories) && s.categories.includes(section)
          );
        }
        return acc;
      }, {});

      setRecentlyUsed(parsed);
      setSectionsData(map);
    };

    loadData();
  }, []);

  // Add to recent
  const addToRecent = async (id) => {
    const updated = [id, ...recentlyUsed.filter((x) => x !== id)].slice(0, 4);
    setRecentlyUsed(updated);
    await AsyncStorage.setItem("recentServices", JSON.stringify(updated));
  };

  // Handle press
  const handlePress = (item) => {
    if (!item.screen) return;

    addToRecent(item.id);
    navigation.navigate(item.screen, {
      title: item.label,
      serviceType: item.screen,
    });
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[GlobalStyles.allContainer]}>
        {ALL_SECTIONS.map((section, idx) => {
          const items = sectionsData[section] || [];
          if (section === "Recently Used" && items.length === 0) return null;

          // Animation config
          const delay = section === "Recently Used" ? 0 : 200 + idx * 100;
          const from = section === "Recently Used" ? "top" : "bottom";

          return (
            <AnimatedEntryView
              key={idx}
              delay={delay}
              from={from}
              duration={300}
            >
              <ThemedCard style={styles.section}>
                <ThemedText style={styles.sectionTitle}>{section}</ThemedText>
                <ThemedCard style={styles.grid}>
                  {items.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.gridItem}
                      onPress={() => handlePress(item)}
                    >
                      <ThemedCard style={styles.iconWrap}>
                        <Image
                          source={
                            item.iconUrl?.startsWith("http")
                              ? { uri: item.iconUrl }
                              : getLocalIcon(item.label)
                          }
                          style={styles.icon}
                        />
                      </ThemedCard>
                      <ThemedText style={styles.itemText}>
                        {item.label}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </ThemedCard>
              </ThemedCard>
            </AnimatedEntryView>
          );
        })}
      </View>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    borderRadius: 10,
    padding: spacing.pV10,
    marginBottom: spacing.pH10,
  },
  sectionTitle: {
    fontFamily: "Poppins-Medium",
    marginBottom: 10,
    fontSize: FontSizes.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-start",
  },
  gridItem: {
    width: "25%",
    alignItems: "center",
    marginBottom: spacing.pH16,
  },

  iconWrap: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  icon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  itemText: {
    fontSize: FontSizes.xxs,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    
  },
});

export default memo(HomeMoreItems);
