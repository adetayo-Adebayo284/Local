// UpdatedBalanceCard.jsx
import React, {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useContext,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ActivityIndicator,
} from "react-native";
import Asteriks from "../../components/icons/Asteriks";

import ThemedIcons from "../../components/themedui/ThemedIcons";
import ThemedView from "../../components/themedui/ThemedView";
import ThemedText from "../../components/themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import { useThemeColors } from "../../context/useThemeColors";
import { GlobalStyles } from "../../constants/Colors";
import { FetchUserWallet } from "../../utils/wallet/FetchUserWallet";
import { useUser } from "../../context/UserContext";

import { NetworkContext } from "../../context/network/NetworkProvider";

export const eyeOpenPath =
  "M12.0003 3C17.3924 3 21.8784 6.87976 22.8189 12C21.8784 17.1202 17.3924 21 12.0003 21C6.60812 21 2.12215 17.1202 1.18164 12C2.12215 6.87976 6.60812 3 12.0003 3ZM12.0003 19C16.2359 19 19.8603 16.052 20.7777 12C19.8603 7.94803 16.2359 5 12.0003 5C7.7646 5 4.14022 7.94803 3.22278 12C4.14022 16.052 7.7646 19 12.0003 19ZM12.0003 16.5C9.51498 16.5 7.50026 14.4853 7.50026 12C7.50026 9.51472 9.51498 7.5 12.0003 7.5C14.4855 7.5 16.5003 9.51472 16.5003 12C16.5003 14.4853 14.4855 16.5 12.0003 16.5ZM12.0003 14.5C13.381 14.5 14.5003 13.3807 14.5003 12C14.5003 10.6193 13.381 9.5 12.0003 9.5C10.6196 9.5 9.50026 10.6193 9.50026 12C9.50026 13.3807 10.6196 14.5 12.0003 14.5Z";
export const eyeCloPath =
  "M9.34268 18.7819L7.41083 18.2642L8.1983 15.3254C7.00919 14.8874 5.91661 14.2498 4.96116 13.4534L2.80783 15.6067L1.39362 14.1925L3.54695 12.0392C2.35581 10.6103 1.52014 8.87466 1.17578 6.96818L3.14386 6.61035C3.90289 10.8126 7.57931 14.0001 12.0002 14.0001C16.4211 14.0001 20.0976 10.8126 20.8566 6.61035L22.8247 6.96818C22.4803 8.87466 21.6446 10.6103 20.4535 12.0392L22.6068 14.1925L21.1926 15.6067L19.0393 13.4534C18.0838 14.2498 16.9912 14.8874 15.8021 15.3254L16.5896 18.2642L14.6578 18.7819L13.87 15.8418C13.2623 15.9459 12.6376 16.0001 12.0002 16.0001C11.3629 16.0001 10.7381 15.9459 10.1305 15.8418L9.34268 18.7819Z";

const BalanceBox = forwardRef((props, ref) => {
  const [loading, setLoading] = useState(false);
  const { isConnected } = useContext(NetworkContext);

  const [isVisible, setIsVisible] = useState(true);
  const theme = useThemeColors();
  const toggleVisibility = () => setIsVisible(!isVisible);
  const { user } = useUser(); // Adjust based on your context value
  const [mainBalance, setMainBalance] = useState(0);
  const [referralBalance, setReferralBalance] = useState(0);

  useImperativeHandle(ref, () => ({
    refreshBalance: loadWallet,
  }));

  const loadWallet = async () => {
    if (!user) return;
    setLoading(true);
    const wallet = await FetchUserWallet(user.appwriteId);
    if (wallet) {
      setMainBalance(wallet.mainBalance / 100);
      setReferralBalance(wallet.referralBalance / 100);
    }
    setLoading(false);
  };
  useEffect(() => {
    loadWallet();
  }, [user]);

  useEffect(() => {
    if (isConnected) {
      loadWallet();
    }
  }, [isConnected]);

  const renderHiddenBalance = () => (
    <View style={styles.hiddenBalance}>
      <View style={styles.asterikRow}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Asteriks key={index} size={12} fill="hsl(252, 30%, 100%)" />
        ))}
      </View>
    </View>
  );

  return (
    <ThemedView style={[styles.wrapper, { backgroundColor: theme.homeHeader }]}>
      <View style={[styles.balanceBox, GlobalStyles.padding]}>
        {/* Top Row */}
        <View style={styles.balanceTop}>
          <View style={styles.balanceLeftSec}>
            <Image
              source={require("../../../assets/images/iconlist/secured_ic.png")}
              style={styles.shield}
            />
            <Text style={styles.smallText}>Available Balance</Text>
            <Pressable onPress={toggleVisibility} style={{ padding: 10 }}>
              <ThemedIcons
                pathData={isVisible ? eyeOpenPath : eyeCloPath}
                size={12}
                strokeWidth={0}
                color="hsl(252, 30%, 100%)"
              />
            </Pressable>
          </View>
          <View style={styles.balanceRightSec}>
            <Text style={styles.smallText}>Referral History</Text>

            <Image
              source={require("../../../assets/images/iconlist/arrowrl.png")}
              style={styles.icon}
            />
          </View>
        </View>

        {/* Amount Row */}

        {isConnected ? (
          <View style={styles.balanceRow}>
            <View style={styles.balanceAmnt}>
              {isVisible ? (
                <ThemedText style={styles.amountText}>
                  ₦{" "}
                  {mainBalance.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </ThemedText>
              ) : (
                renderHiddenBalance()
              )}
              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#fff"
                  style={{ marginLeft: 6 }}
                />
              ) : (
                <Image
                  source={require("../../../assets/images/iconlist/arrowrl.png")}
                  style={styles.icon}
                />
              )}
            </View>

            <View style={styles.balanceRefamnt}>
              {isVisible ? (
                <ThemedText style={styles.amountText}>
                  ₦{" "}
                  {referralBalance.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </ThemedText>
              ) : (
                renderHiddenBalance()
              )}
            </View>
          </View>
        ) : (
          <View style={styles.networkError}>
            <Text style={styles.networkErrorText}>
              Please check your network internet
            </Text>
          </View>
        )}
      </View>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    alignSelf: "center",
    borderRadius: 10,
    overflow: "hidden",
    minHeight: 85,
  },
  balanceBox: {
    width: "100%",
    right: 0,
  },
  balanceTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLeftSec: {
    flexDirection: "row",
    alignItems: "center",
  },
  balanceRightSec: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceAmnt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hiddenBalance: {
    height: FontSizes.lg + 4, // Adjust +4 if your amountText lineHeight differs
    justifyContent: "center",
  },

  balanceRefamnt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  amountText: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Bold",
    color: "hsl(252, 30%, 100%)",
  },
  smallText: {
    fontSize: FontSizes.xs,
    color: "hsl(252, 30%, 100%)",
    fontFamily: "Poppins-Regular",
  },
  shield: {
    width: 12,
    height: 12,
    marginRight: 5,
    alignSelf: "center",
  },

  icon: {
    width: 12,
    height: 12,
    resizeMode: "contain",
  },

  asterikRow: {
    flexDirection: "row",
    gap: 1,
    alignItems: "center",
  },
  networkError: {
    paddingVertical: 12,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    alignItems: "flex-start",
    borderRadius: 10,
    justifyContent: "center",
    paddingHorizontal: 12,
  },

  networkErrorText: {
    color: "red",
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default BalanceBox;
