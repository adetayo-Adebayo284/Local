import React from "react";
import { Text, StyleSheet } from "react-native";
import { spacing } from "../../../../utils/responsive/Spacing";
import { Colors } from "../../../../constants/Colors";
import FontSizes from "../../../../constants/FontSize";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import ThemedView from "../../../../components/themedui/ThemedView";
import ThemedText from "../../../../components/themedui/ThemedText";
import Spacer from "../../../../components/themedui/Spacer";
import CustomSwitch from "../../../../components/switch/CustomSwitch";
import SetMenuLs from "../../components/SetMenuLs";

import useAlertSubscription from "../hooks/useAlertSubscription";

const SmsAlertSubScrn = () => {
  const { user } = useUser();
  const usersDocId = user?.usersDocId;
  const { value: alertEnabled, toggleSubscription } = useAlertSubscription(
    "smsSubscriptionAlert",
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
              value={alertEnabled}
              disabled={false}
              onValueChange={toggleSubscription}
            />
          ),
        },
      ],
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <Spacer height={20} />

      <ThemedView>
        <ThemedText style={styles.content}>
          Activate SMS Transfer & Withdrawal alerts to get real-time transaction
          notifications.
        </ThemedText>
        <Spacer height={10} />
        <ThemedText style={styles.content}>
          <Text style={{ color: Colors.primary }}>₦6 per alert</Text>. You can
          unsubscribe anytime
        </ThemedText>
      </ThemedView>

      <Spacer height={20} />
      <SetMenuLs menuData={menuData} showIcons={false} showLogout={false} />
    </ThemedView>
  );
};

export default SmsAlertSubScrn;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.pH12,
  },
  content: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
});
