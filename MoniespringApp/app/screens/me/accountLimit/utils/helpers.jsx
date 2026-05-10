import { useNavigation } from "@react-navigation/native";

export const isActive = (Tier, activeTier = 1) => Tier <= (activeTier ?? 1);

export const currency = (v) =>
  v == null
    ? "Unlimited"
    : `₦${Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

export const useAccountLimitUpgradeHandler = (
  ctxTier,
  from = "AccountLimit"
) => {
  const navigation = useNavigation();
  const nextTier = ctxTier >= 3 ? null : ctxTier + 1;

  const handleUpgradePress = () => {
    if (!nextTier) return;
    if (nextTier === 2) {
      navigation.navigate("SignIDveri", { upgradeFlow: true, from });
      return;
    }
    if (nextTier === 3) {
      navigation.navigate("Tier3Requirements", { from });
      return;
    }
    navigation.navigate("AccountLimitDetail", { targetTier: nextTier });
  };

  return { handleUpgradePress, nextTier };
};
