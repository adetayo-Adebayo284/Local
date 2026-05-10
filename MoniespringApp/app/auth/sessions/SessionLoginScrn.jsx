import React, { useState } from "react";

import { View, Text, StyleSheet, Image, BackHandler } from "react-native";
import {
  useRoute,
  useNavigation,
  useFocusEffect,
} from "@react-navigation/native";
import { Colors } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";
import Spacer from "../../components/themedui/Spacer";

export default function SessionLoginScrn() {
  const theme = useThemeColors();
  const navigation = useNavigation();
  const route = useRoute();
  const userIdentifier = route?.params?.userIdentifier || "";
  const passcodeHash = route?.params?.passcodeHash || "";
  const [loading, setLoading] = useState(false);

 

  const handleOtpPress = () => {
    setLoading(true);
    setTimeout(() => {
      navigation.navigate("SessionOtp", {
        phone: userIdentifier,
        mode: "login",
        passcodeHash,
      });
      setLoading(false);
    }, 800);
  };

  return (
    <ThemedView style={styles.sslsCont}>
      <View style={styles.sslsIconwr}>
        <Image
          source={require("../../../assets/images/iconlist/notepri.png")}
          style={{ width: 64, height: 64, resizeMode: "contain" }}
        />
      </View>
      <ThemedText style={styles.sslsITitle}>Device Changed</ThemedText>
      <Spacer height={18} />
      <ThemedText style={styles.sslsIContent}>
        For your <Text style={{ color: Colors.primary }}>security</Text>, we
        need to verify it’s really you before allowing access on this device
      </ThemedText>
      <View style={styles.sslsFooter}>
        <ThemedBtn
          title={"Continue"}
          paddingVertical={14}
          onPress={handleOtpPress}
          loading={loading}
          width={"90%"}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  sslsCont: {
    flex: 1,
    paddingHorizontal: spacing.pH14,
    paddingTop: spacing.pV60,
    paddingBottom: 40,
    justifyContent: "flex-start",
  },

  sslsFooter: {
    marginTop: "auto",
    width: "100%",
  },

  sslsIconwr: {
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  sslsITitle: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
    textAlign: "center",
  },

  sslsIContent: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 8,
  },
});
