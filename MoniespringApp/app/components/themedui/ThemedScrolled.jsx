import React from "react";
import { ScrollView, StyleSheet, RefreshControl, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemeColors } from "../../context/useThemeColors";

const ThemedScrolled = ({
  children,
  style,
  contentContainerStyle,
  extraBottom = 16,
  enableRefresh = false,
  refreshing = false,
  onRefresh = () => {},
  refreshColors,
  refreshBg,
  refreshTint,
  refreshOffset = 100,
  ...props
}) => {
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();

  const finalTintColor = refreshTint || theme.constColor;
  const finalColors = refreshColors || [finalTintColor];

  return (
    <ScrollView
      style={[styles.scrollView, style]}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingBottom: insets.bottom + extraBottom },
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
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
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});

export default ThemedScrolled;
