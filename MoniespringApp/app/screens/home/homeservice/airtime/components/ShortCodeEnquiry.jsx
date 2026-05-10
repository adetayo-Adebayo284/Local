import React from "react";
import {
  View,
  Image,
  StyleSheet,
  Linking,
  Pressable,
  ActivityIndicator,
} from "react-native";
import ThemedView from "../../../../../components/themedui/ThemedView";
import ThemedText from "../../../../../components/themedui/ThemedText";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import ThemedGray from "../../../../../components/themedui/ThemedGray";
import FontSizes from "../../../../../constants/FontSize";
import Spacer from "../../../../../components/themedui/Spacer";
import { useUssdData } from "../hooks/useUssdData";
import { spacing } from "../../../../../utils/responsive/Spacing";
import { RightArr } from "../../../../../components/icons/globalicons/Globalicons";
import { useThemeColors } from "../../../../../context/useThemeColors";

const logoPlaceholder = require("../../../../../../assets/images/iconlist/default_op.png");

const ShortCodeEnquiry = () => {
  const { providers, loading } = useUssdData(/* minLoaderTime= */ 1000);
  const theme = useThemeColors();

  const handleDial = (code) => {
    const encoded = encodeURIComponent(code);
    const telURL = `tel:${encoded}`;
    Linking.openURL(telURL).catch((err) =>
      console.warn("Error opening dialer:", err)
    );
  };

  if (loading) {
    return (
      <ThemedCard style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={theme.constColor} />
      </ThemedCard>
    );
  }

  return (
    <ThemedCard>
      {providers.map((provider) => (
        <View style={styles.section} key={provider.id}>
          <View style={styles.provider}>
            <Image
              source={provider.logo ? { uri: provider.logo } : logoPlaceholder}
              defaultSource={logoPlaceholder}
              onError={(e) => {
                e.currentTarget.setNativeProps({ source: [logoPlaceholder] });
              }}
              style={styles.logo}
            />
            <Spacer height={20} />
            <ThemedText style={styles.providerName}>{provider.name}</ThemedText>
          </View>
          <Spacer height={16} />
          {provider.ussds.map((item) => (
            <Pressable key={item.id} onPress={() => handleDial(item.code)}>
              <ThemedView style={styles.ussdItem}>
                <View style={styles.ussdContent}>
                  <ThemedText style={styles.ussdTitle}>{item.title}</ThemedText>
                  <ThemedGray style={styles.ussdCode}>{item.code}</ThemedGray>
                </View>

                <RightArr width={18} height={18} />
              </ThemedView>
            </Pressable>
          ))}
        </View>
      ))}
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  wrapper: {},
  section: {
    width: "100%",
   padding:spacing.pH14,
    borderRadius: 10,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  provider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    resizeMode: "contain",
  },
  providerName: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  ussdItem: {
    borderRadius: 10,
    paddingHorizontal: spacing.pH14,
    minHeight: 56,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ussdContent: {
    flexDirection: "column",
    justifyContent: "center",
    gap: 4,
  },
  ussdTitle: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  ussdCode: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
});

export default ShortCodeEnquiry;
