import React, { useMemo } from "react";
import { StyleSheet, Pressable, View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../../context/useThemeColors";
import { useProfileConfig } from "../../screens/home/profile/context/ProfileConfigContext";
import { spacing } from "../../utils/responsive/Spacing";
import { Colors } from "../../constants/Colors";
import { BellIcon } from "../icons/globalicons/Globalicons";
import { useUser } from "../../context/user/usercontext/UserContext";
import { HeadsetIcon } from "../icons/globalicons/Globalicons";
import { useIdentity } from "../../context/user/hooks/useIdentity";
import ThemedView from "../themedui/ThemedView";
import ThemedIcons from "../themedui/ThemedIcons";
import ThemedText from "../themedui/ThemedText";
import GlobalAvatar from "../avatar/GlobalAvatar";
import FontSizes from "../../constants/FontSize";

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
  avatarWidth = 35,
  avatarHeight = 35,
}) => {
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();


  const { user, userProfile, loading: userLoading, ready, avatar } = useUser();
 
 
  const authReady = Boolean(ready); 

  const identityResult = useIdentity();
  const { trueIdentity, displayName, avatarSource } = identityResult || {};


  const userName = useMemo(() => {
    const raw =
      (user?.userNickname || userProfile?.userNickname || "").trim() ||
      (trueIdentity?.first_name || "").trim() ||
      (displayName || "").trim() ||
      "";

    if (!raw) return "";
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [
    user?.userNickname,
    userProfile?.userNickname,
    trueIdentity?.first_name,
    displayName,
  ]);

  const isLoggedIn = authReady && !!userName;

  const resolvedAvatarSource = avatarSource || avatar || undefined;

  return (
    <ThemedView
      style={[
        styles.HomeHeader,
        { paddingTop: insets.top, height: 50 + insets.top },
      ]}
    >
      <Pressable
        style={styles.userInfo}
        onPress={onAvatarPress}
        accessibilityLabel={
          isLoggedIn ? `Open ${userName}'s profile` : "Sign in or log in"
        }
      >
        <View style={styles.avatarShadowWrapper}>
          <GlobalAvatar
            noOnPress
            width={avatarWidth}
            height={avatarHeight}
            source={resolvedAvatarSource}
          />
        </View>

        <View style={{ maxWidth: 160, marginLeft: 8 }}>

          {!authReady ? (
            <ThemedText style={styles.userName} numberOfLines={1}>
              {"\u00A0"}
            </ThemedText> 
          ) : isLoggedIn ? (
            <>
              <ThemedText
                style={[styles.userName, styles.userNameTail]}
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
            </>
          ) : (
            <ThemedText style={styles.userName}>Sign In / Login</ThemedText>
          )}
        </View>
      </Pressable>

      {/* settings / notifications unchanged */}
      <View style={styles.notification}>
        {showSettings && (
          <Pressable onPress={onSettingsPress} style={{ padding: 10 }}>
            <HeadsetIcon size={20} strokeColor={theme.text} strokeWidth={1.4} />
          </Pressable>
        )}

        {showNotification && (
          <Pressable
            onPress={onNotificationPress}
            hitSlop={10}
            style={{ paddingHorizontal: 6 }}
            accessibilityLabel="Notifications"
          >
            <View style={styles.iconWrapper}>
              {typeof notificationIcon === "string" ? (
                <ThemedIcons
                  pathData={notificationIcon}
                  size={20}
                  strokeWidth={0}
                  color={theme.text}
                />
              ) : (
                React.createElement(notificationIcon, {
                  size: 20,
                  strokeColor: theme.text,
                })
              )}

              {notificationCount > 0 && (
                <View
                  style={[
                    styles.notificationBadge,
                    { borderColor: theme.background },
                  ]}
                >
                  <Text
                    style={styles.notificationText}
                    numberOfLines={1}
                    allowFontScaling={false}
                  >
                    {notificationCount > 99 ? "99+" : notificationCount}
                  </Text>
                </View>
              )}
            </View>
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
    height: 1,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  userName: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  userNameTail: {
    maxWidth: 120,
    flexShrink: 1,
  },
  userSub: {
    fontSize: FontSizes.xx,
    color: Colors.gray,
    marginTop: 2,
    fontFamily: "Poppins-Regular",
  },
  notification: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.pV10,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflow: "visible",
  },

  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: Colors.failed,
    minWidth: 12,
    height: 12,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  notificationText: {
    color: Colors.white,
    fontSize: FontSizes.xx,
    fontFamily: "Poppins-Medium",
    includeFontPadding: false,
    textAlign: "center",
  },
  tierBadge: {
    backgroundColor: Colors.tint,
    borderRadius: 20,
    paddingHorizontal: spacing.pH8,

    marginTop: 2,
    alignSelf: "flex-start",
  },
  tierText: {
    color: Colors.primary,
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },

  avatarShadowWrapper: {
   
    borderRadius: 35 / 2,
    elevation: 6, 
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    overflow: "visible",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default HomeHeader;
