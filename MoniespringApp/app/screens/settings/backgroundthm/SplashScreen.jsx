import React, { useEffect } from "react";
import { Image, StyleSheet, BackHandler } from "react-native";
import { useNavigation, CommonActions } from "@react-navigation/native";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedGray from "../../../components/themedui/ThemedGray";
import ThemedText from "../../../components/themedui/ThemedText";
import { useThemeColors } from "../../../context/useThemeColors";
import FontSizes from "../../../constants/FontSize";

export default function SplashScreen() {
  const navigation = useNavigation();
  const theme = useThemeColors();

  useEffect(() => {
    // Disable Android back gesture and back button
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    const timeout = setTimeout(() => {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "App" }],
        })
      );
    }, 1000);

    return () => {
      clearTimeout(timeout);
      backHandler.remove();
    };
  }, []);

  return (
    <ThemedCard style={styles.container}>
      <ThemedCard style={styles.content}>
        <Image
          source={require("../../../../assets/images/iconlist/loogo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <ThemedText style={styles.title}>MonieSpring</ThemedText>
        <ThemedGray style={styles.subtitle}>
          Spring into smart finance.
        </ThemedGray>
      </ThemedCard>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
  },
  logo: {
    width: 90,
    height: 90,
    marginBottom: 15,
  },
  title: {
    fontSize: FontSizes.xmmm,
    fontFamily: "Poppins-Medium",
  },
  subtitle: {
    fontSize: FontSizes.md,
    marginTop: 8,
    fontFamily: "Poppins-Regular",
  },
});
