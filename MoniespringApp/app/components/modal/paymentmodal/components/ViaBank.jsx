import { View } from "react-native";
import React from "react";

import styles from "../styles/addmnStyle";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { FormatPhoneNum } from "../../../amountbox/utils/PhoneUtils";
import { copyToClipboard } from "../../../../screens/transactions/utils/ClipboardUtils";
import { useThemeColors } from "../../../../context/useThemeColors";
import ThemedCard from "../../../themedui/ThemedCard";
import ThemedBtn from "../../../themedui/ThemedBtn";
import ThemedDivider from "../../../themedui/ThemedDivider";
import ThemedGray from "../../../themedui/ThemedGray";
import ThemedText from "../../../themedui/ThemedText";
import Spacer from "../../../themedui/Spacer";

const ViaBank = () => {
  const { userProfile } = useUser();
  const accountNumber = FormatPhoneNum(userProfile.mobile?.slice(1));
  const theme = useThemeColors();

  return (
    <ThemedCard>
      <ThemedDivider style={styles.acntdivider} />

      {/* Account Number */}
      <ThemedGray style={styles.anctlabel}>
        Moniespring Account Number
      </ThemedGray>
      <ThemedText style={styles.anctaccount}>{accountNumber}</ThemedText>
      <Spacer height={12} />
      {/* Copy Button */}
      <View style={styles.acntbuttonRow}>
        <ThemedBtn
          title={"Copy Number"}
          style={styles.copyBtn}
          onPress={() => copyToClipboard(accountNumber)}
          type="outline"
        />

        <ThemedBtn
          title={"Share Details"}
          style={styles.copyBtn}
          onPress={{}}
        />
      </View>
    </ThemedCard>
  );
};

export default ViaBank;
