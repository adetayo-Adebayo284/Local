import React, { useEffect } from "react";
import { Image, StyleSheet } from "react-native";
import { useThemeColors } from "../../../context/useThemeColors";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedGray from "../../../components/themedui/ThemedGray";
import ThemedText from "../../../components/themedui/ThemedText";
import FontSizes from "../../../constants/FontSize";
import { navigationRef, navigate } from "../../../navigation/NavigationService";

export default function SplashScreen({ route }) {
  const theme = useThemeColors();
  const nextRoute = route?.params?.nextRoute || "Tabs";

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (navigationRef.isReady()) {
        navigate(nextRoute);
      } else {
        const unsubscribe = navigationRef.addListener("state", () => {
          if (navigationRef.isReady()) {
            navigate(nextRoute);

            unsubscribe();
          }
        });
      }
    }, 1000);

    return () => {
      clearTimeout(timeout);
    };
  }, [nextRoute]);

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
    width: 65,
    height: 65,
  },
  title: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
  },
  subtitle: {
    fontSize: FontSizes.md,

    fontFamily: "Poppins-Regular",
  },
});
