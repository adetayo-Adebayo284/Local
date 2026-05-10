import { Pressable, StyleSheet, View, TouchableOpacity } from "react-native";
import React, { memo } from "react";
import { Image } from "expo-image";

import { useThemeColors } from "../../../context/useThemeColors";
import { useUser } from "../../../context/user/usercontext/UserContext";
import {
  canNavigate,
  unlockNavigation,
} from "../../../utils/navigation/navigationLock";
import ThemedText from "../../../components/themedui/ThemedText";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";

const placeholder = require("../../../../assets/images/iconlist/placeholder.png");

const HomeServiceItem = ({ item, navigation, tintColor }) => {
  const { ninProfile } = useUser();
  const isLoggedIn = Boolean(ninProfile?.first_name?.trim());
  const theme = useThemeColors();

  const isDisabled = item.disabled === true; // ← IMPORTANT

  const imageSource =
    item?.iconUrl && item.iconUrl.startsWith("http")
      ? item.iconUrl
      : placeholder;

  const handlePress = () => {
    if (isDisabled) return; // ← PREVENT PRESS
    if (!canNavigate()) return;

    if (!isLoggedIn) {
      navigation.navigate("Login");
    } else if (item.screen) {
      navigation.navigate(item.screen, { title: item.label });
    }

    setTimeout(() => unlockNavigation(), 300);
  };

  return (
    <View style={styles.contwrap}>
      <Pressable
        onPress={handlePress}
        disabled={isDisabled}
        style={[
          styles.HomeServiceItem,
          isDisabled && { opacity: 0.5 }, 
        ]}
      >
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor: theme.mode === "light" ? theme.tint : theme.tint,
            },
          ]}
        >
          <Image
            source={imageSource}
            placeholder={placeholder}
            contentFit="contain"
            style={[styles.serviceImage, tintColor ? { tintColor } : null]}
            transition={300}
            cachePolicy="disk"
          />
        </View>
        <ThemedText style={styles.serviceText}>{item.label}</ThemedText>
      </Pressable>
    </View>
  );
};

const areEqual = (prevProps, nextProps) => {
  return (
    prevProps.item.iconUrl === nextProps.item.iconUrl &&
    prevProps.item.label === nextProps.item.label &&
    prevProps.theme.text === nextProps.theme.text
  );
};

export default memo(HomeServiceItem, areEqual);

const styles = StyleSheet.create({
  contwrap: {
    width: "25%",
    borderRadius: 20,
    overflow: "hidden",
    marginVertical: 2,
  },
  HomeServiceItem: {
    padding: 5,
    alignItems: "center",
  },
  iconWrapper: {
    padding: spacing.pH8,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceImage: {
    width: 25,
    height: 25,
  },
  serviceText: {
    fontSize: FontSizes.xxs,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    marginTop: 5,
  },
});
