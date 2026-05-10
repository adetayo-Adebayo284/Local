import React, { useEffect, useState } from "react";
import { View, Image, StyleSheet, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import transactionData from "../../../../assets/data/transactionBox.json";
import ThemedText from "../../../components/themedui/ThemedText";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";
import { useUser } from "../../../context/user/usercontext/UserContext";
import { useThemeColors } from "../../../context/useThemeColors";
import { Colors } from "../../../constants/Colors";

// SVG icons
import {
  HmSaving,
  TransaferTbnkIc,
} from "../../../components/icons/globalicons/ExtraIcons";

import ToBankIc from "../../../components/icons/globalicons/ExtraIcons";

// SVG REGISTRY (outside component)
export const SVG_ICONS = {
  TransaferTbnkIc,
  ToBankIc,
  HmSaving,
};

/**
 * Static image map: explicit requires so Metro can bundle properly.
 */
const RAW_IMAGES = {
  "tomoniespring.png": require("../../../../assets/images/iconlist/loogo.png"),
  "savingsnaira.png": require("../../../../assets/images/iconlist/savingsNaira.png"),
};

// Convert to lowercase map
const IMAGES = Object.keys(RAW_IMAGES).reduce((acc, k) => {
  acc[k.toLowerCase()] = RAW_IMAGES[k];
  return acc;
}, {});

const TransactionBox = () => {
  const [transactions, setTransactions] = useState([]);
  const { isLoggedIn } = useUser();
  const navigation = useNavigation();
  const theme = useThemeColors();

  useEffect(() => {
    setTransactions(transactionData);
  }, []);

  const shouldTint = (filename) => {
    if (!filename) return false;
    const n = filename.trim().toLowerCase();
    return (
      n === "transfertobank.png" ||
      n === "tomoniespring.png" ||
      n === "savingsnaira.png"
    );
  };
  const handlePress = (item) => {
    if (!isLoggedIn) {
      navigation.navigate("Login");
      return;
    }

    switch (item.title) {
      case "To Bank":
        navigation.navigate("TransferToBnkScrn");
        break;

      case "To Moniespring":
        navigation.navigate("TransferToMonScrn");
        break;

      case "Savings":
        navigation.navigate("TestingScreen");
        break;

      default:
        break;
    }
  };

  const getImageSource = (filename) => {
    if (!filename) return null;
    const key = String(filename).trim().toLowerCase();
    return IMAGES[key] ?? null;
  };

  return (
    <View style={styles.wrapRow}>
      {transactions.map((item) => {
        const src = getImageSource(item.icon);

        if (!src && !item.svg) {
          console.warn(
            "[TransactionBox] Missing icon for:",
            item.icon,
            "— check JSON"
          );
        }

        const SvgIcon = item.svg ? SVG_ICONS[item.svg] : null;

        return (
          <View key={item.id} style={styles.boxWrap}>
            <View
              style={[styles.cardBox, { backgroundColor: theme.bgSecondary }]}
            >
              <Pressable
                onPress={() => handlePress(item)}
                android_ripple={{ color: theme.ripple, borderless: false }}
                style={styles.pressable}
              >
                <View
                  style={[styles.iconWrapper, { backgroundColor: theme.tint }]}
                >
                  {SvgIcon ? (
                    <SvgIcon
                      width={24}
                      height={24}
                      color={theme.iconTint ?? Colors.primary}
                    />
                  ) : (
                    <Image
                      source={
                        src ??
                        require("../../../../assets/images/iconlist/placeholder.png")
                      }
                      style={[
                        styles.icon,
                        shouldTint(item.icon) && {
                          tintColor: theme.iconTint ?? Colors.primary,
                        },
                      ]}
                      resizeMode="contain"
                    />
                  )}
                </View>

                <ThemedText style={styles.label}>{item.title}</ThemedText>
              </Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  boxWrap: {
    width: "32%",
    marginBottom: spacing.pV8,
    alignItems: "center",
  },
  cardBox: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    paddingVertical: spacing.pV6,
    paddingHorizontal: spacing.pH6,
    alignItems: "center",
    justifyContent: "center",
  },
  pressable: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  iconWrapper: {
    padding: spacing.pH8,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  icon: {
    width: 27,
    height: 27,
    resizeMode: "contain",
  },
  label: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
  },
});

export default TransactionBox;
