import { StyleSheet, Pressable, View, Text } from "react-native";
import { ScrollView, RefreshControl } from "react-native";


import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ThemedIcons from "../themedui/ThemedIcons";
import ThemedText from "../themedui/ThemedText";
import GlobalAvatar from "../avatar/GlobalAvatar";
import React from "react";
import ThemedView from "../themedui/ThemedView";
import { useThemeColors } from "../../context/useThemeColors";
import { useUser } from "../../context/UserContext";

export const BellIcon =
  "M20 17H22V19H2V17H4V10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10V17ZM18 17V10C18 6.68629 15.3137 4 12 4C8.68629 4 6 6.68629 6 10V17H18ZM9 21H15V23H9V21Z";

export const CsIc =
  "M19.9381 8H21C22.1046 8 23 8.89543 23 10V14C23 15.1046 22.1046 16 21 16H19.9381C19.446 19.9463 16.0796 23 12 23V21C15.3137 21 18 18.3137 18 15V9C18 5.68629 15.3137 3 12 3C8.68629 3 6 5.68629 6 9V16H3C1.89543 16 1 15.1046 1 14V10C1 8.89543 1.89543 8 3 8H4.06189C4.55399 4.05369 7.92038 1 12 1C16.0796 1 19.446 4.05369 19.9381 8ZM3 10V14H4V10H3ZM20 10V14H21V10H20ZM7.75944 15.7849L8.81958 14.0887C9.74161 14.6662 10.8318 15 12 15C13.1682 15 14.2584 14.6662 15.1804 14.0887L16.2406 15.7849C15.0112 16.5549 13.5576 17 12 17C10.4424 17 8.98882 16.5549 7.75944 15.7849Z";

const HomeHeader = ({
  showTier = true,
  tierText = "🛡 Tier 3",
  onTierPress = () => {},
  showSettings = true,
  onSettingsPress = () => {},
  showNotification = true,
  notificationIcon = BellIcon,
  onNotificationPress = () => {},
  notificationCount = 0,
  onAvatarPress,
  avatarNoPress = false,
}) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const theme = useThemeColors();

  const { ninProfile } = useUser();
  const userName = ninProfile?.first_name ? ninProfile.first_name : "User";

  return (
    <ThemedView
      style={[
        styles.HomeHeader,
        { paddingTop: insets.top, height: 65 + insets.top },
      ]}
    >
      <View style={styles.userInfo}>
        <GlobalAvatar
          width={30}
          height={30}
          noOnPress={avatarNoPress}
          onPress={onAvatarPress}
        />

        <View style={{ maxWidth: 160 }}>
          <ThemedText
            style={styles.userName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            Hi, {userName}
          </ThemedText>
          {showTier && (
            <Pressable onPress={onTierPress} style={styles.tierBadge}>
              <Text style={styles.tierText}>{tierText}</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.notification}>
        {showSettings && (
          <Pressable onPress={onSettingsPress} style={{ padding: 10 }}>
            <ThemedIcons
              pathData={CsIc}
              size={20}
              strokeWidth={0}
              color={theme.text}
            />
          </Pressable>
        )}

        {showNotification && (
          <Pressable onPress={onNotificationPress} style={{ padding: 10 }}>
            <ThemedIcons
              pathData={notificationIcon}
              size={20}
              strokeWidth={0}
              color={theme.text}
            />
            {notificationCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>
                  {notificationCount > 99 ? "99+" : notificationCount}
                </Text>
              </View>
            )}
          </Pressable>
        )}
      </View>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  HomeHeader: {
    position: "absolute",
    zIndex: 1,
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingLeft: 18,
    paddingRight: 10,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 20,
    marginRight: 10,
  },
  userName: {
    fontSize: 14,
    fontFamily: "Poppins-Regular",
  },
  notification: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    paddingVertical: 10,
  },
  notificationBadge: {
    position: "absolute",
    top: 7,
    right: 6,
    backgroundColor: "red",
    minWidth: 14,
    height: 14,
    borderRadius: 7, // half of height for perfect round
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3, // ensures space for text
  },

  notificationText: {
    color: "white",
    fontSize: 10,
    fontFamily: "Poppins-Bold",
  },
  tierBadge: {
    backgroundColor: "#EDE9FE",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 2,
    alignSelf: "flex-start",
  },
  tierText: {
    color: "#7C3AED",
    fontSize: 12,
    fontWeight: "600",
  },
});

export default HomeHeader;
