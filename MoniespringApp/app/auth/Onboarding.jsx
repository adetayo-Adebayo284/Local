import { View, StyleSheet, Image, Platform, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import OnboardingImages from "./WalkThrough";
import Swiper from "react-native-swiper";
import { useNavigation } from "@react-navigation/native";
import ThemedBtn from "../components/themedui/ThemedBtn";
import ThemedView from "../components/themedui/ThemedView";
import ThemedText from "../components/themedui/ThemedText";
import ThemedGray from "../components/themedui/ThemedGray";
import FontSizes from "../constants/FontSize";
import { useThemeColors } from "../context/useThemeColors";
import Spacer from "../components/themedui/Spacer";
import appLogo from "./images/logo.png";

export default function Onboarding() {
  const theme = useThemeColors();
  const navigation = useNavigation();

  const WalkThroughList = [
    {
      id: 1,
      title: "Welcome to Moniespring",
      subtitle: "Easy Top-Up",
      description: "Quickly and Easily top-up your mobile airtime and data.",
      image: OnboardingImages.easy,
    },
    {
      id: 2,
      title: "Easy Top-Up",
      subtitle: "Secure Payments",
      description: "Safe and secure transactions with our platform.",
      image: OnboardingImages.secure,
    },
    {
      id: 3,
      title: "Secure Payment",
      subtitle: "24/7 customer support",
      description: "We're here to assist you anytime, day or night.",
      image: OnboardingImages.support,
    },
  ];

  return (
    <>
      <StatusBar value="auto" />
      <ThemedView
        style={{
          flex: 1,

          paddingTop: Platform.OS === "android" ? 0 : 0,
        }}
      >
        {/*   <Image source={appLogo} style={styles.logo} /> */}
        <Swiper
          loop={false}
          showsPagination
          dotStyle={[styles.dot, { backgroundColor: theme.gray }]}
          activeDotStyle={[
            styles.activeDot,
            { backgroundColor: theme.constColor },
          ]}
          paginationStyle={styles.paginationStyle}
        >
          {WalkThroughList.map((item) => (
            <View key={item.id} style={styles.slide}>
              <Image source={item.image} style={styles.imageContainer} />
              <View style={styles.textContainer}>
                <ThemedText style={styles.subtitle}>{item.subtitle}</ThemedText>
                <ThemedGray style={styles.description}>
                  {item.description}
                </ThemedGray>
              </View>
            </View>
          ))}
        </Swiper>

        <View style={[styles.btnContainer]}>
          <ThemedBtn
            title="Sign Up"
            width="90%"
            type="filled"
            activeOpacity={0.3}
            onPress={() => {
              navigation.navigate("SignNum");
            }}
          />
          <Spacer height={20} />
          <ThemedBtn
            title="Login"
            width="90%"
            type="outline"
            activeOpacity={0.5}
            onPress={() => {
              navigation.navigate("Login");
            }}
          />
        </View>
      </ThemedView>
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
    paddingBottom: 100,
  },
  imageContainer: {
    width: "90%",
    height: "55%",
    resizeMode: "contain",
  },
  paginationStyle: {
    position: "absolute",
    bottom: 300,
  },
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
    bottom: 40,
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
