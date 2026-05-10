import React from "react";
import { StyleSheet, View } from "react-native";
import { GlobalStyles } from "../../../../constants/Colors";
import { MailBox } from "../../../../components/icons/globalicons/Globalicons";
import { spacing } from "../../../../utils/responsive/Spacing";
import { useThemeColors } from "../../../../context/useThemeColors";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { useNavigation } from "@react-navigation/native";
import FontSizes from "../../../../constants/FontSize";
import ThemedText from "../../../../components/themedui/ThemedText";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import ThemedView from "../../../../components/themedui/ThemedView";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";
import Spacer from "../../../../components/themedui/Spacer";

const ChgeEmailScrn = () => {
  const theme = useThemeColors();
  const { userProfile } = useUser();
  const navigation = useNavigation();

  const showLoader = (dbg = false) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ThemedView
      style={[GlobalStyles.sslsCont, { backgroundColor: theme.bgSecondary }]}
    >
      <View style={styles.sslsIconwr}>
        <MailBox />
      </View>
      <ThemedText style={styles.sslsITitle}>Current Email</ThemedText>
      <Spacer height={18} />
      <ThemedGray style={styles.sslsIContent}>{userProfile.email}</ThemedGray>
      <View style={GlobalStyles.sslsFooter}>
        <ThemedBtn
          title={"Continue"}
          paddingVertical={14}
          width={"90%"}
          onPress={() =>
            navigation.navigate("VerifyLoginPass", {
              onSuccess: () => {
                showLoader();
                setTimeout(() => {
                  hideLoader();

                  navigation.navigate("VerifyEmailSubmitScrn");
                }, 400);
              },
            })
          }
        />
      </View>
    </ThemedView>
  );
};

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

export default ChgeEmailScrn;
