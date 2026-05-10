import React from "react";
import { Pressable, View, Image, StyleSheet } from "react-native";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import ThemedText from "../../../../../components/themedui/ThemedText";
import { spacing } from "../../../../../utils/responsive/Spacing";
import { useThemeColors } from "../../../../../context/useThemeColors";
import { Colors } from "../../../../../constants/Colors";
import FontSizes from "../../../../../constants/FontSize";

const ProviderList = ({ providers, activeId, onSelect }) => {
  const theme = useThemeColors();
  return (
    <ThemedCard>
      {providers.map((provider) => {
        const isSelected = activeId === provider.id;
        return (
          <Pressable
            key={provider.id}
            style={[styles.providerRow, isSelected && styles.providerRowActive]}
            onPress={() => onSelect(provider)}
            android_ripple={{
              color: theme.ripple,
              borderless: false,
              radius: 300,
            }}
          >
            <ThemedCard style={styles.leftRow}>
              <Image source={provider.src} style={styles.providerIcon} />
              <ThemedText style={styles.providerLabel}>
                {provider.name}
              </ThemedText>
            </ThemedCard>

            {/* Radio button */}
            <ThemedCard
              style={[styles.radioOuter, isSelected && styles.radioOuterActive]}
            >
              {isSelected && <View style={styles.radioInner} />}
            </ThemedCard>
          </Pressable>
        );
      })}
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  providerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.pV12,
    paddingHorizontal: spacing.pH16,
  },

  leftRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  providerIcon: {
    width: 32,
    height: 32,
    marginRight: 12,
    resizeMode: "contain",
  },
  providerLabel: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.gray,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterActive: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  AmntCont: {
    paddingHorizontal: spacing.pH10,
    marginBottom: spacing.pV10,
  },
});

export default ProviderList;
