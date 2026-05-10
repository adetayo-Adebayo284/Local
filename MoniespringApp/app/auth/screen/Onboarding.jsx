import React from "react";
import { View, StyleSheet, Image, Platform, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useThemeColors } from "../../context/useThemeColors";

import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";

import OnboardingImages from "../utils/WalkThrough";
import Swiper from "react-native-swiper";

import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedGray from "../../components/themedui/ThemedGray";
import FontSizes from "../../constants/FontSize";
import Spacer from "../../components/themedui/Spacer";

import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Onboarding() {
  const theme = useThemeColors();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get("window");

  const WalkThroughList = [
    {
      id: 1,
      title: "Welcome to Moniespring",
      subtitle: "Welcome to Moniespring",
      description: "Quickly and Easily top-up your mobile airtime and data.",
      image: OnboardingImages.easy,
    },
    {
      id: 2,
      title: "Springcash",
      subtitle: "Sprincash",
      description: "Safe and secure transactions with our platform.",
      image: OnboardingImages.springcash,
    },
    {
      id: 3,
      title: "Easy Top-Up",
      subtitle: "Secure Payments",
      description: "Safe and secure transactions with our platform.",
      image: OnboardingImages.secure,
    },
    {
      id: 4,
      title: "Secure Payment",
      subtitle: "24/7 customer support",
      description: "We're here to assist you anytime, day or night.",
      image: OnboardingImages.support,
    },
  ];

  const imageHeight = Math.round(height * 0.48);
  const btnContainerBottom = 20 + (insets.bottom || 0);
  const paginationBottom = Math.max(
    Math.round(height * 0.3),
    btnContainerBottom + 80
  );

  return (
    <>
      <StatusBar value="auto" />
      <ThemedCard
        style={{ flex: 1, paddingTop: Platform.OS === "android" ? 0 : 0 }}
      >
        <Swiper
          loop={false}
          showsPagination
          dotStyle={[styles.dot, { backgroundColor: theme.gray }]}
          activeDotStyle={[
            styles.activeDot,
            { backgroundColor: theme.constColor },
          ]}
          paginationStyle={{
            position: "absolute",
            bottom: paginationBottom,
            left: 0,
            right: 0,
            alignItems: "center",
          }}
        >
          {WalkThroughList.map((item) => (
            <View key={item.id} style={styles.slide}>
              <Image
                source={item.image}
                style={[styles.imageContainer, { height: imageHeight }]}
              />
              <View style={styles.textContainer}>
                <ThemedText style={styles.subtitle}>{item.subtitle}</ThemedText>
                <ThemedGray style={styles.description}>
                  {item.description}
                </ThemedGray>
              </View>
            </View>
          ))}
        </Swiper>

        <View style={[styles.btnContainer, { bottom: btnContainerBottom }]}>
          <ThemedBtn
            title="Sign Up"
            type="filled"
            activeOpacity={0.8}
            onPress={async () => {
              await AsyncStorage.setItem("has_viewed_onboarding", "true");
              navigation.replace("SignNum");
            }}
            paddingVertical={13}
          />
          <Spacer height={20} />
          <ThemedBtn
            title="Login"
            type="outline"
            activeOpacity={0.8}
            onPress={async () => {
              await AsyncStorage.setItem("has_viewed_onboarding", "true");
              navigation.replace("Login");
            }}
            paddingVertical={13}
          />
        </View>
      </ThemedCard>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logo: {
    position: "absolute",
    top: 60,
    left: 20,
    width: 100,
    height: 100,
    resizeMode: "contain",
    zIndex: 10,
  },

  slide: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingVertical: 20,
  },
  imageContainer: {
    width: "90%",
    resizeMode: "contain",
  },

  // we compute paginationStyle inline; these are dot look styles only
  dot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    margin: 3,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    margin: 3,
  },

  btnContainer: {
    position: "absolute",
    left: 30,
    right: 30,
  },

  btnTextFilled: {
    fontFamily: "Poppins-Bold",
    fontSize: FontSizes.md,
  },
  textContainer: {
    paddingHorizontal: 30,
    alignItems: "center",
  },

  subtitle: {
    fontSize: FontSizes.xmm,
    textAlign: "center",
    marginBottom: 10,
    fontFamily: "Poppins-Bold",
  },

  description: {
    fontSize: FontSizes.md,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
  },
});
