import React from "react";
import {
  ScrollView,
  StyleSheet,
  RefreshControl,
  Platform,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../../context/useThemeColors";
import { LinearGradient } from "expo-linear-gradient";

const ThemedScrolled = React.forwardRef(
  (
    {
      children,
      style = {},
      contentContainerStyle = {},
      extraBottom = 16,
      enableRefresh = false,
      refreshing = false,
      onRefresh = () => {},
      refreshColors,
      refreshBg,
      refreshTint,
      refreshOffset = 100,
      bgS,
      gradientColors = null,
      gradientLocations = null,
      gradientStart = { x: 0, y: 0 },
      gradientEnd = { x: 0, y: 1 },
      ...props
    },
    ref
  ) => {
    const insets = useSafeAreaInsets();
    const theme = useThemeColors();

    const finalTintColor = refreshTint || theme.constColor;
    const finalColors = refreshColors || [finalTintColor];

    const styleBg =
      (style &&
        (style.backgroundColor ||
          (Array.isArray(style) &&
            style.find((s) => s && s.backgroundColor)?.backgroundColor))) ??
      undefined;

    let finalBgColor;
    if (typeof bgS === "string") {
      finalBgColor = bgS;
    } else if (bgS) {
      finalBgColor = theme.bgPrimary;
    } else {
      finalBgColor = styleBg ?? theme.bgSecondary;
    }

    const scrollView = (
      <ScrollView
        ref={ref}
        style={[styles.scrollView, { backgroundColor: "transparent" }, style]}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + extraBottom },
          contentContainerStyle,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={props.keyboardShouldPersistTaps ?? "always"}
        refreshControl={
          enableRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={finalTintColor}
              colors={Platform.OS === "android" ? finalColors : undefined}
              progressBackgroundColor={refreshBg}
              progressViewOffset={refreshOffset}
            />
          ) : null
        }
        {...props}
      >
        {children}
      </ScrollView>
    );

    if (Array.isArray(gradientColors) && gradientColors.length > 0) {
      return (
        <LinearGradient
          colors={gradientColors}
          locations={gradientLocations}
          start={gradientStart}
          end={gradientEnd}
          style={[styles.gradientContainer, { backgroundColor: finalBgColor }]}
        >
          <View style={styles.inner}>{scrollView}</View>
        </LinearGradient>
      );
    }

    return (
      <ScrollView
        ref={ref}
        style={[styles.scrollView, { backgroundColor: finalBgColor }, style]}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + extraBottom },
          contentContainerStyle,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={props.keyboardShouldPersistTaps ?? "always"}
        refreshControl={
          enableRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={finalTintColor}
              colors={Platform.OS === "android" ? finalColors : undefined}
              progressBackgroundColor={refreshBg}
              progressViewOffset={refreshOffset}
            />
          ) : null
        }
        {...props}
      >
        {children}
      </ScrollView>
    );
  }
);

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});

export default ThemedScrolled;
