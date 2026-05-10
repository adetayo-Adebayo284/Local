import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { useThemeColors } from "../../../context/useThemeColors";
import ThemedText from "../../../components/themedui/ThemedText";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";

const ThemeOptBtn = ({
  title,
  description = false,
  icon = false,
  iconToggle = false,
  onPress,
  isActive,
}) => {
  const theme = useThemeColors();

  return (
    <Pressable
      style={[styles.settingsButton, { backgroundColor: theme.bgSecondary }]}
      onPress={onPress}
    /*   android_ripple={{
        color: theme.ripple,
        borderless: false,
        radius: 300,
      }} */
    >
      <View style={styles.titleWrap}>
        {icon && iconToggle && (
          <View style={{ width: 20, height: 20, marginRight: 12 }}>
            {React.createElement(icon, {
              size: 20,
              color: theme.text,
            })}
          </View>
        )}

        <View style={{ flexShrink: 1 }}>
          <ThemedText style={[styles.title, { color: theme.text }]}>
            {title}
          </ThemedText>
          {description && (
            <ThemedText style={[styles.description, { color: theme.gray }]}>
              {description}
            </ThemedText>
          )}
        </View>
      </View>

      <View style={styles.radioWrapper}>
        <View style={[styles.radio, isActive && styles.radioSelected]}>
          {isActive && <View style={styles.radioDot} />}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  settingsButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  titleWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 5,
  },
  title: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  description: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    lineHeight:20,
    marginTop: 2,
  },
  radioWrapper: {
    marginLeft: 10,
  },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  radioSelected: {
    borderColor: Colors.primary,
  },
  radioDot: {
    width: 8,
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 5,
  },
});

export default ThemeOptBtn;
