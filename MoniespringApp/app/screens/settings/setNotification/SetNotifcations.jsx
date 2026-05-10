import React from "react";
import { StyleSheet } from "react-native";
import { spacing } from "../../../utils/responsive/Spacing";
import ThemedView from "../../../components/themedui/ThemedView";
import SetMenuLs from "../components/SetMenuLs";
import Spacer from "../../../components/themedui/Spacer";

const SetNotifcations = () => {
  const menuData = [
    {
      items: [
        {
          id: "1",
          title: "SMS Alert Subscription",
          screen: "SmsAlertSubScrn",
        },
        {
          id: "2",
          title: "Email Notification Settings",
          screen: "EmailAlertSubScrn",
        },
      ],
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <Spacer height={20} />
      <SetMenuLs menuData={menuData} showIcons={false} showLogout={false} />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.pH12,
  },
});

export default SetNotifcations;
