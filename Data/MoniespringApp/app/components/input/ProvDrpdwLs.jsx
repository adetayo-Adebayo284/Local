import React from "react";
import { View, Pressable, Image, StyleSheet } from "react-native";
import ThemedCard from "../themedui/ThemedCard";
import ThemedDivider from "../themedui/ThemedDivider";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";

const ProvDrpdwLs = ({ serviceProviders, onSelect }) => {
  const theme = useThemeColors();
  return (
    <View style={styles.modalContent}>
      <ThemedCard style={styles.dropdownContent}>
        <View style={styles.dropdownGrid}>
          {serviceProviders.map((item, index) => (
            <React.Fragment key={item.id}>
              <Pressable
                onPress={() => onSelect(item)}
                android_ripple={{ color: theme.ripple }}
                style={styles.dropdownItem}
              >
                <Image source={item.src} style={styles.dropdownImage} />
                <ThemedText style={styles.providerName}>{item.name}</ThemedText>
              </Pressable>
              {index !== serviceProviders.length - 1 && (
                <ThemedDivider width="90%" style={styles.dropdownDivider} />
              )}
            </React.Fragment>
          ))}
        </View>
      </ThemedCard>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContent: {
    position: "absolute",
    top: 140,
    left: 25,
    right: 20,
    zIndex: 10,
  },
  dropdownContent: {
    position: "absolute",
    top: 40,
    padding: 5,
    borderRadius: 10,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    minWidth: 180,
  },
  dropdownGrid: {
    flexDirection: "column",
    gap: 2,
    justifyContent: "center",
    width: "100%",
  },
  dropdownItem: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
  },
  dropdownImage: {
    width: 30,
    height: 30,
    margin: 5,
    resizeMode: "contain",
  },
  dropdownDivider: {
    alignSelf: "center",
    marginLeft: 12,
  },
  providerName: {
    fontSize: 14,
    marginLeft: 8,
  },
});

export default ProvDrpdwLs;
