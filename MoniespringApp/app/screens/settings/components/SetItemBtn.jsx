import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { spacing } from "../../../utils/responsive/Spacing";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import FontSizes from "../../../constants/FontSize";
import { Colors } from "../../../constants/Colors";

const SetItemBtn = ({
  iconComponent: IconComponent,
  title,
  description,
  onPress,
  ArrowIcon,
  toggleFp,
  item,
  ripple,
  extraContent = null,
  titleStyle = null,
}) => (
  <Pressable
    style={[styles.container, item?.isLogout && styles.signOut]}
    onPress={onPress}
    android_ripple={item?.isLogout ? ripple : null}
  >
    <View style={styles.row}>
      <View style={styles.left}>
        {IconComponent && (
          <View style={styles.icon}>
            <IconComponent />
          </View>
        )}
        <View style={styles.textContainer}>
          <ThemedText
            style={[
              styles.title,
              item?.isLogout && styles.signOutText,
              titleStyle,
            ]}
          >
            {title}
          </ThemedText>
          {description && (
            <ThemedGray style={styles.description}>{description}</ThemedGray>
          )}
        </View>
      </View>
      <View style={styles.right}>
        {toggleFp ? (
          <View style={styles.toggleWrapper}>{toggleFp}</View>
        ) : (
          ArrowIcon && <ArrowIcon />
        )}
      </View>
    </View>

    {extraContent ? (
      <View style={styles.extraWrapper}>{extraContent}</View>
    ) : null}
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.pV12,
    flexDirection: "column",
    alignItems: "stretch",
  },
  toggleWrapper: {
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    maxHeight: 36,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  textContainer: {
    flexDirection: "column",
    flex: 1,
  },

  description: {
    fontSize: FontSizes.xxs,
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

  extraWrapper: {
    marginTop: spacing.pV8,
    width: "100%",
  },

  signOutText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    color: Colors.warning,
    width: "100%",
  },
});

export default React.memo(SetItemBtn);
