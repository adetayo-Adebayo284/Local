import React, { useLayoutEffect } from "react";
import { useRoute, useNavigation } from "@react-navigation/native";
import GlobalScreenRoutes from "../navigation/GlobalScreenRoutes";
import { useThemeColors } from "../context/useThemeColors";

import ThemedScrolled from "../components/themedui/ThemedScrolled";

const GlobalScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const theme = useThemeColors();
  const { screenKey } = route.params || {};

  const config = GlobalScreenRoutes(theme)[screenKey];

  useLayoutEffect(() => {
    if (config) {
      navigation.setOptions({
        title: config.title || "",
        headerRight:
          config.showHeaderIcon && typeof config.headerRight === "function"
            ? () => config.headerRight({ navigation, route })
            : undefined,
      });
    }
  }, [config, navigation, route]);

  if (!config) return null;

  // Pull out keys we don’t want to pass to ThemedScrolled
  const { Component, title, showHeaderIcon, headerRight, ...scrollProps } =
    config;

  return (
    <ThemedScrolled style={{ flex: 1 }} {...scrollProps}>
      <Component />
    </ThemedScrolled>
  );
};

export default GlobalScreen;
