// LogMenu.jsx
import React, { useState, useEffect } from "react";
import { StyleSheet, Switch, Linking, Platform } from "react-native";
import ThemedView from "../../../components/themedui/ThemedView";
import SetMenuLs from "../../../components/menu/settings/SetMenuLs";
import Spacer from "../../../components/themedui/Spacer";
import { spacing } from "../../../utils/responsive/Spacing";
import { useBiometricToggle } from "../../../utils/biometrics/useBiometricToggle";
import ToastMessage from "../../../components/ToastMessage";
import ErrCardModal from "../../../components/modal/ErrCardModal";
import { useThemeColors } from "../../../context/useThemeColors";
import MainLoader from "../../../components/loaders/MainLoader";
import { useUser } from "../../../context/UserContext";
import CustomSwitch from "../../../components/switch/CustomSwitch";

const LogMenu = () => {
  const theme = useThemeColors();
  const [disableSwitch, setDisableSwitch] = useState(false);
  const { user } = useUser();

  const usersDocId = user?.usersDocId ?? null;
  const openFingerprintSettings = () => {
    if (Platform.OS === "android") {
      Linking.openSettings();
    } else {
      Linking.openURL("App-Prefs:");
    }
  };

  // Pass userId to useBiometricToggle to make the setting user-specific
  const {
    isBiometricSupported,
    isEnabled,
    toggleBiometric,
    biometricType,

    showLoader,
    showModal,
    setShowModal,
  } = useBiometricToggle(usersDocId);

  const menuData = [
    {
      items: [
        { id: "1", title: "Forgot Password", screen: "PrivacyScreen" },
        { id: "2", title: "Auto-logout Setting", screen: "AutoLockOpt" },
      ],
    },
  ];

  // Only show biometric toggle if supported and user is logged in
  if (isBiometricSupported && usersDocId) {
    menuData.push({
      items: [
        {
          id: "3",
          title: `Login with ${biometricType}`,
          toggleFp: (
            <CustomSwitch
              value={isEnabled}
              onValueChange={(val) => {
                if (!val) {
                  setDisableSwitch(true);
                  setShowModal(true);
                } else {
                  toggleBiometric();
                }
              }}
            />
          ),
        },
      ],
    });
  }

  return (
    <>
      <ThemedView style={styles.container}>
        <Spacer height={20} />
        <SetMenuLs menuData={menuData} showIcons={false} showLogout={false} />
      </ThemedView>

      <MainLoader visible={showLoader} />

      <ErrCardModal
        description={
          disableSwitch
            ? "Are you sure you want to disable fingerprint login?"
            : "Enabled successfully"
        }
        hideTitle={true}
        hideDescription={false}
        confirmText={disableSwitch ? "Disable" : "Okay"}
        cancelText={disableSwitch ? "No" : ""}
        visible={showModal}
        allowBackGestureDismiss={false}
        allowBackdropDismiss={false}
        singleBtn={!disableSwitch}
        onCancel={() => setShowModal(false)}
        onModalHide={() => setDisableSwitch(false)}
        onConfirm={async () => {
          if (disableSwitch) {
            setShowModal(false);
            toggleBiometric({ forceDisable: true });
          } else {
            setShowModal(false);
          }
        }}
        showImage={false}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.pH12,
  },
});

export default LogMenu;
