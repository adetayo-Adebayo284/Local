import React from "react";
import {
  View,
  Image,
  StyleSheet,
  Linking,
  Pressable,
} from "react-native";
import ThemedView from "../themedui/ThemedView";
import ThemedText from "../themedui/ThemedText";
import ThemedCard from "../themedui/ThemedCard";
import ThemedGray from "../themedui/ThemedGray";
import FontSizes from "../../constants/FontSize";
import Spacer from "../themedui/Spacer";
import FetchLoader from "../loaders/FetchLoader";

import { useUssdData } from "../../hooks/useUssdData";

const rightArrow = require("../../../assets/images/iconlist/rightarrow-ic.png");
const logoPlaceholder = require("../../../assets/images/iconlist/default_op.png");

const ShortCodeEnquiry = () => {
  const { providers, loading } = useUssdData(/* minLoaderTime= */ 1000);

  const handleDial = (code) => {
    const encoded = encodeURIComponent(code);
    const telURL = `tel:${encoded}`;
    Linking.openURL(telURL).catch((err) =>
      console.warn("Error opening dialer:", err)
    );
  };
  if (loading) {
    return <FetchLoader visible={true} size={40} />;
  }

  return (
    <ThemedCard contentContainerStyle={styles.wrapper}>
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
                <Image source={rightArrow} style={styles.arrowIcon} />
              </ThemedView>
            </Pressable>
          ))}
        </View>
      ))}
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "center",
  },
  section: {
    marginBottom: 24,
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
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ussdContent: {
    flexDirection: "column",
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
  arrowIcon: {
    width: 18,
    height: 18,
    resizeMode: "contain",
  },
});

export default ShortCodeEnquiry;
