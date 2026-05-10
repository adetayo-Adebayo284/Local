import React from "react";
import { View, Text } from "react-native";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";
import KycLevelsCard from "./components/KycLevelsCard";
import { GlobalStyles } from "../../../../constants/Colors";
import AccountLimitCard from "../../../me/accountLimit/components/accountLimitCard";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { useIdentity } from "../../../../context/user/hooks/useIdentity";
import accountLimitData from "../../../me/accountLimit/components/accountLimitData";
import { useAccountLimitUpgradeHandler } from "../../../me/accountLimit/utils/helpers";
import Spacer from "../../../../components/themedui/Spacer";
import KycLevelFinalCard from "./components/KycLevelFinalCard";

const KycLevelScrn = () => {
  const { user } = useUser();
  const { hasBvn, hasNin, source: identitySource } = useIdentity();

  const ctxTier = Number(user?.userTier ?? 0);
  const { handleUpgradePress, nextTier } = useAccountLimitUpgradeHandler(
    ctxTier,
    "KycLevelScrn"
  );

  const nextItem = accountLimitData.find((d) => d.Tier === nextTier);

  return (
    <ThemedScrolled style={GlobalStyles.allContainer}>
      <KycLevelsCard />

      <Spacer height={16} />

      {nextItem ? (
        <AccountLimitCard
          item={nextItem}
          activeTier={ctxTier}
          hasBvn={hasBvn}
          hasNin={hasNin}
          identitySource={identitySource}
          showProgress={false}
          expandRequirements={true}
          pressable={false}
        />
      ) : (
        <KycLevelFinalCard activeTier={ctxTier} />
      )}

      <Spacer height={24} />

      {nextTier && (
        <ThemedBtn
          title={`Upgrade to Tier ${nextTier}`}
          onPress={handleUpgradePress}
          style={GlobalStyles.fixedBtn}
          width={"100%"}
        />
      )}
    </ThemedScrolled>
  );
};

export default KycLevelScrn;
