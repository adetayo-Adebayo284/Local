import React, { useState, useEffect, memo } from "react";
import { View, SectionList, StyleSheet, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { HomeMoreService } from "./components/HomeMoreSerive";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";
import { useThemeColors } from "../../../context/useThemeColors";
import {
  canNavigate,
  unlockNavigation,
} from "../../../utils/navigation/navigationLock";

import DeferredRender from "../../../components/loaders/DeferredRender";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";

const placeholder = require("../../../../assets/images/iconlist/placeholder.png");

// Storage key with clean name
const STORAGE_KEY_RECENT_SERVICES = "USER_RECENTLY_USED_SERVICES";

// Clean storage helpers
const saveRecentServices = async (list) => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY_RECENT_SERVICES,
      JSON.stringify(list)
    );
  } catch {}
};

const loadRecentServices = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY_RECENT_SERVICES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const ServiceIcon = ({ iconUrl, tintColor }) => {
  const imageSource =
    iconUrl && iconUrl.startsWith("http") ? iconUrl : placeholder;

  return (
    <Image
      source={imageSource}
      placeholder={placeholder}
      contentFit="contain"
      style={{ width: 24, height: 24, tintColor: tintColor || null }}
      transition={300}
      cachePolicy="disk"
    />
  );
};

const HomeMoreScreen = () => {
  const navigation = useNavigation();
  const theme = useThemeColors();

  const [recentServices, setRecentServices] = useState([]);

  // Load saved recently-used on mount
  useEffect(() => {
    (async () => {
      const saved = await loadRecentServices();
      setRecentServices(saved);
    })();
  }, []);

  const handlePress = (item) => {
    if (!item) return;

    // 🔥 Delay 2 seconds before adding to recently used
    setTimeout(() => {
      setRecentServices((prev) => {
        const filtered = prev.filter((i) => i.id !== item.id);
        const updated = [item, ...filtered];

        saveRecentServices(updated); // persist
        return updated;
      });
    }, 2000);

    if (!canNavigate()) return;

    if (item.screen) {
      navigation.navigate(item.screen);
    }

    setTimeout(() => unlockNavigation(), 500);
  };

  const sections = [
    ...(recentServices.length > 0
      ? [{ title: "Recently Used", data: recentServices }]
      : []),
    ...HomeMoreService,
  ];

  return (
    <DeferredRender minVisibleMs={300} fullScreen={true}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        renderSectionHeader={({ section }) => (
          <ThemedCard style={styles.card}>
            <ThemedText style={styles.header}>{section.title}</ThemedText>
            <View style={styles.grid}>
              {section.data.map((item) => {
                const coloredIds = [12, 14, 16, 17];
                const tintColor = coloredIds.includes(item.id)
                  ? theme.constColor
                  : null;
                const isDisabled = item.disabled === true;

                return (
                  <View key={item.id} style={styles.contwrap}>
                    <Pressable
                      onPress={() => !isDisabled && handlePress(item)}
                      disabled={isDisabled}
                      style={[styles.pressable, isDisabled && { opacity: 0.5 }]}
                    >
                      <View
                        style={[
                          styles.iconWrapper,
                          { backgroundColor: theme.bgPrimary },
                        ]}
                      >
                        <ServiceIcon
                          iconUrl={item.iconUrl}
                          tintColor={tintColor}
                        />
                      </View>
                      <ThemedText style={styles.itemText}>
                        {item.label}
                      </ThemedText>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </ThemedCard>
        )}
        renderItem={() => null}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      />
    </DeferredRender>
  );
};

export default memo(HomeMoreScreen);

const styles = StyleSheet.create({
  container: {
    padding: spacing.pH10,
  },
  card: {
    borderRadius: 10,
    padding: spacing.pV10,
    marginBottom: 16,
  },
  header: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  item: {
    width: "25%",
    alignItems: "center",
    marginVertical: spacing.pV8,
  },
  itemText: {
    marginTop: 6,
    fontSize: FontSizes.xxs,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
  },
  contwrap: {
    width: "25%",
    borderRadius: 16,
    overflow: "hidden",
  },
  pressable: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.pH5,
  },
  iconWrapper: {
    padding: spacing.pH8,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  loaderWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
