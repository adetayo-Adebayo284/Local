import React, { useState, useRef } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { saveBiometricModalDismissedTime } from "../../../screens/settings/loginsettings/biometrics/loginBiometricReminder";
import { Colors } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";
import { useUser } from "../../../context/user/usercontext/UserContext";
import { useBiometricToggle } from "../loginsettings/biometrics/useBiometricToggle";
import { spacing } from "../../../utils/responsive/Spacing";
import { RightArr } from "../../../components/icons/globalicons/Globalicons";
import { checkAndCachePaymentPin } from "../../../components/modal/paymentmodal/utils/checkAndCachePaymentPin";
import { usePaymentPin } from "../../../components/modal/paymentpin/context/PaymentPinContext";
import IconsMap from "../../../components/icons/IconsMap";
import ThemedCard from "../../../components/themedui/ThemedCard";
import SetItemBtn from "./SetItemBtn";
import { ModalActions } from "../../../components/customBottmSheet/utils/ModalActions";

const SetMenuLs = React.memo(
  ({
    menuData,
    showIcons = true,
    extraContentMap = {},
    titleStyle = null,
    titleStyleMap = {},
  }) => {
    const theme = useThemeColors();
    const navigation = useNavigation();
    const bioModalRef = useRef();
    const { updatePaymentPin } = usePaymentPin();
    const [openSheet, setOpenSheet] = useState(false);
    const { logout, user } = useUser();
    const usersDocId = user?.usersDocId ?? null;
    const { isEnabled, toggleBiometric } = useBiometricToggle(usersDocId);

    const openLogoutSheet = () => {
      const actionId = `logout_${Date.now()}`;

      ModalActions[actionId] = {
        onConfirm: async () => {
          await ModalActions[actionId]?.closeSheet?.();
          setTimeout(() => handleLogout(), 200);
        },

        onCancel: async () => {
          await ModalActions[actionId]?.closeSheet?.();
        },
      };

      navigation.navigate("BottomSheetModalScreen", {
        actionId,
        sheetType: "logout",
      });
    };

    const hideLoader = () => {
      if (navigation.canGoBack && navigation.canGoBack()) {
        navigation.goBack();
      } else {
      }
    };

    const handleLogout = async () => {
      navigation.navigate("LoaderScrn", { dbg: true });
      try {
        await logout();
      } catch (err) {
        Alert.alert("Logout Failed", err.message);
      } finally {
        hideLoader();
      }
    };

 
    const handleLogoutPress = () => {
      openLogoutSheet();
    };

    return (
      <View>
        {menuData.map((section, sectionIndex) => {
          const isLogoutSection = section.items.some((item) => item.isLogout);
          return (
            <ThemedCard
              key={`section-${sectionIndex}`}
              style={[styles.section, isLogoutSection && styles.logoutSection]}
            >
              {section.items.map((item) => {
                const IconResolved =
                  showIcons && IconsMap[item.iconComponent]
                    ? IconsMap[item.iconComponent]
                    : null;
                const resolvedTitleStyle = titleStyleMap[item.id] ?? titleStyle;

                return (
                  <SetItemBtn
                    key={item.id}
                    item={item}
                    iconComponent={IconResolved}
                    title={item.title}
                    titleStyle={resolvedTitleStyle}
                    description={item.description}
                    ArrowIcon={
                      item.toggleFp || item.isLogout
                        ? null
                        : () => (
                            <RightArr
                              size={16}
                              style={{ marginLeft: 8 }}
                              color={Colors.gray}
                            />
                          )
                    }
                    toggleFp={item.toggleFp}
                    onPress={async () => {
                      if (item.toggleFp) return;

                      if (item.isLogout) {
                        handleLogoutPress();
                        return;
                      }
                      if (item.onPress) {
                        item.onPress();
                        return;
                      }

                      if (!item.screen) return;

                      // If this is the Paymenu entry (id "2" or screen "Paymenu"), verify payment PIN first
                      if (item.screen === "Paymenu") {
                        navigation.navigate("LoaderScrn", { dbg: true });

                        try {
                          if (!usersDocId) {
                            Alert.alert(
                              "User not available",
                              "Please try again later."
                            );
                            return;
                          }

                          const pinExists = await checkAndCachePaymentPin(
                            usersDocId,
                            { forceServer: true }
                          );
                          updatePaymentPin(pinExists);

                          // hide loader BEFORE navigating
                          hideLoader();

                          if (!pinExists) {
                            navigation.navigate("PaymentPinReminder");
                          } else {
                            navigation.navigate(item.screen);
                          }
                        } catch (err) {
                          console.warn(
                            "Error checking payment PIN before navigating:",
                            err
                          );
                          Alert.alert(
                            "Could not verify payment PIN",
                            "Please try again."
                          );
                          hideLoader();
                        }

                        return;
                      }

                      navigation.navigate(item.screen);
                    }}
                    ripple={
                      item.isLogout && {
                        color: theme.log,
                        borderless: false,
                        radius: 400,
                      }
                    }
                    extraContent={extraContentMap[item.id]}
                  />
                );
              })}
            </ThemedCard>
          );
        })}
      </View>
    );
  }
);
const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.pV12,
    borderRadius: 12,
    paddingHorizontal: spacing.pH16,
  },
  logoutSection: {
    marginTop: spacing.pH14,
    borderRadius: 12,
  },
  extraWrapper: {
    marginTop: spacing.pV8,
    width: "100%",
  },
});

export default SetMenuLs;
