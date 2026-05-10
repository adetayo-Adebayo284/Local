import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "../../../../constants/Colors";
import FontSizes from "../../../../constants/FontSize";
import { useNavigation } from "@react-navigation/native";
import { GlobalStyles } from "../../../../constants/Colors";
import ThemedView from "../../../../components/themedui/ThemedView";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import Spacer from "../../../../components/themedui/Spacer";
import CustomSwitch from "../../../../components/switch/CustomSwitch";
import SetMenuLs from "../../components/SetMenuLs";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";

import { useUser } from "../../../../context/user/usercontext/UserContext";
import useAlertSubscription from "../hooks/useAlertSubscription";

const EmailAlertSubScrn = () => {
  const navigation = useNavigation();
  const { userProfile, user } = useUser();

  const usersDocId = user?.usersDocId;

  const { value: emailAlertEnabled, toggleSubscription } = useAlertSubscription(
    "emailSubscriptionAlert",
    usersDocId
  );

  const menuData = [
    {
      items: [
        {
          id: "1",
          title: "Transfer & Withdrawal Alerts",
          toggleFp: (
            <CustomSwitch
              value={emailAlertEnabled}
              disabled={false}
              onValueChange={toggleSubscription}
            />
          ),
        },
      ],
    },
  ];

  return (
    <ThemedView style={GlobalStyles.sslsCont}>
      <Spacer height={20} />

      <ThemedView>
        <ThemedGray style={styles.content}>
          Your registered email for transaction alerts is{" "}
          <Text style={{ color: Colors.primary }}>{userProfile.email}</Text>.
        </ThemedGray>
      </ThemedView>

      <Spacer height={50} />

      <SetMenuLs menuData={menuData} showIcons={false} showLogout={false} />

      <View style={GlobalStyles.sslsFooter}>
        <ThemedBtn
          title={"Modify your email"}
          width={"90%"}
          paddingVertical={14}
          onPress={() => navigation.navigate("ChgeEmailScrn")}
        />
      </View>
    </ThemedView>
  );
};

export default EmailAlertSubScrn;

const styles = StyleSheet.create({

  content: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
});
