import React from "react";
import { View, FlatList } from "react-native";
import { useThemeColors } from "../../../context/useThemeColors";
import { useUser } from "../../../context/user/usercontext/UserContext";
import { useIdentity } from "../../../context/user/hooks/useIdentity";
import { useAccountLimitUpgradeHandler } from "./utils/helpers";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import AccountLimitCard from "./components/accountLimitCard";
import accountLimitData from "./components/accountLimitData";
import styles from "./styles/style";
import { Colors } from "../../../constants/Colors";

export default function AccountLimit({
  data = accountLimitData,
  activeTier: activeTierProp,
}) {
  const theme = useThemeColors();
  const { user } = useUser();
  const { hasBvn, hasNin, source: identitySource } = useIdentity();

  const ctxTier =
    typeof activeTierProp !== "undefined"
      ? Number(activeTierProp)
      : Number(user?.userTier ?? 0);

  const { handleUpgradePress, nextTier } = useAccountLimitUpgradeHandler(
    ctxTier,
    "AccountLimit"
  );
  const nextTierToOpen = ctxTier >= 3 ? null : ctxTier + 1;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        contentContainerStyle={styles.listWrap}
        data={data}
        keyExtractor={(i) => i.id?.toString() || String(i.Tier)}
        extraData={{ ctxTier, hasBvn, hasNin, identitySource }}
        renderItem={({ item }) => (
          <AccountLimitCard
            item={item}
            activeTier={ctxTier}
            defaultOpen={item.Tier === nextTierToOpen}
            hasBvn={hasBvn}
            hasNin={hasNin}
            identitySource={identitySource}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        showsVerticalScrollIndicator={false}
      />

      {ctxTier < 3 && (
        <View style={[styles.bottomWrap, { backgroundColor: theme.bgPrimary }]}>
          <ThemedBtn
            title={`Upgrade to Tier ${nextTier}`}
            onPress={handleUpgradePress}
            paddingVertical={14}
            width={"90%"}
          />
         
        </View>
      )}
    </View>
  );
}
