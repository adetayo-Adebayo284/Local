import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import ThemedText from "../../themedui/ThemedText";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";

const SetItemBtn = ({
  iconComponent: IconComponent,
  title,
  onPress,
  ArrowIcon,
  toggleFp,
  item,
  ripple,
}) => (
  <Pressable
    style={[styles.container, item?.isLogout && styles.signOut]}
    onPress={onPress}
    android_ripple={item?.isLogout ? ripple : null}
  >
    <View style={styles.left}>
      {IconComponent && (
        <View style={styles.icon}>
          <IconComponent />
        </View>
      )}

      <ThemedText style={[styles.title, item?.isLogout && styles.signOutText]}>
        {title}
      </ThemedText>
    </View>

    {toggleFp ? toggleFp : ArrowIcon && <ArrowIcon />}
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.pV12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  icon: {
    marginRight: 15,
    width: 20,
    alignItems: "center",
  },

  title: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },

  arrow: {
    width: 16,
    height: 16,
    resizeMode: "contain",
  },

  signOutText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    color: "#FF3B30",

    width: "100%",
  },
});

export default React.memo(SetItemBtn);
