import React from "react";
import { Image, StyleSheet } from "react-native";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedGray from "../../components/themedui/ThemedGray";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import Spacer from "../../components/themedui/Spacer";

const LoanIntro = () => {
  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.card}>
        <Image
          source={require("../../../assets/images/iconlist/loanbg.png")}
          style={styles.image}
          resizeMode="cover"
        />
        <Spacer height={16} />
        <ThemedText style={styles.title}>
          Financial Lifeline In Your Pocket
        </ThemedText>
        <Spacer height={10} />
        <ThemedGray style={styles.subtitle}>
          Get access to microloans in just a few taps. No paperwork, no queues.
        </ThemedGray>
      </ThemedView>
      <Spacer />
      <ThemedBtn title={"Apply Now"} width="85%" />
    </ThemedView>
  );
};

export default LoanIntro;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  title: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
    textAlign: "center",
  },
  subtitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    paddingHorizontal: spacing.pH10,
  },
});
