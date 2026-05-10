import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, Linking, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { spacing } from "../../../utils/responsive/Spacing";
import { useBiometricToggle } from "./biometrics/useBiometricToggle";
import { useUser } from "../../../context/user/usercontext/UserContext";
import ThemedView from "../../../components/themedui/ThemedView";
import SetMenuLs from "../components/SetMenuLs";
import Spacer from "../../../components/themedui/Spacer";
import CustomSwitch from "../../../components/switch/CustomSwitch";
import BottomContent from "../../../components/modal/BottomContent";
import BottomListModal from "../../../components/modal/BottomListModal";
import Toast from "react-native-toast-message";

const LogMenu = () => {
  const [disableSwitch, setDisableSwitch] = useState(false);
  const biometricModalRef = useRef();

  const { user } = useUser();
  const navigation = useNavigation();
  const usersDocId = user?.usersDocId ?? null;

  // Nav-based loader visibility state (so UI can disable while LoaderScrn is shown)
  const [navLoaderVisible, setNavLoaderVisible] = useState(false);

  // Your navigation loader functions (the ones you want to use)
  const showLoader = (dbg = false) => {
    setNavLoaderVisible(true);
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    setNavLoaderVisible(false);
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const openFingerprintSettings = () => {
    if (Platform.OS === "android") {
      Linking.openSettings();
    } else {
      Linking.openURL("App-Prefs:");
    }
  };

  // Hook for login biometric toggle
  const {
    isBiometricSupported,
    isEnabled,
    toggleBiometric,
    biometricType,
    isEnrolled,
    showLoader: biometricHookLoading, // boolean from hook
    showModal,
    setShowModal,
  } = useBiometricToggle(usersDocId);

  // Open/close bottom sheet when hook sets showModal
  useEffect(() => {
    if (showModal) {
      biometricModalRef.current?.show?.();
    }
  }, [showModal]);

  const menuData = [
    {
      items: [
        { id: "1", title: "Change Password", screen: "ChangeLoginPwd" },
        { id: "2", title: "Forgot Password", screen: "PrivacyScreen" },
        { id: "3", title: "Auto-lock Setting", screen: "AutoLockOpt" },
      ],
    },
  ];

  // show switch only if device supports and user is present
  if (isBiometricSupported && usersDocId) {
    menuData.push({
      items: [
        {
          id: "4",
          title: `Login with ${biometricType}`,
          toggleFp: (
            <CustomSwitch
              value={isEnabled}
              // disable the switch while the hook OR your nav-loader is active
              disabled={
                Boolean(biometricHookLoading) || Boolean(navLoaderVisible)
              }
              onValueChange={(val) => {
                // prevent double-taps if a loader is visible
                if (biometricHookLoading || navLoaderVisible) return;

                if (val && !isEnrolled) {
                  Toast.show({
                    type: "customToast",
                    text1: "You have not set any fingerprint on this device.",
                  });
                  return;
                }

                if (!val) {
                  // Turning OFF -> show confirmation sheet
                  setDisableSwitch(true);
                  setShowModal(true); // will trigger sheet via useEffect
                  return;
                }

                if (!usersDocId) {
                  Toast.show({
                    type: "customToast",
                    text1: "Missing user id. Can't enable fingerprint.",
                  });
                  return;
                }

                // Navigate to VerifyLoginPass which will call onSuccess with verifiedPin
                navigation.navigate("VerifyLoginPass", {
                  onSuccess: async (verifiedPin) => {
                    try {
                      // close verify screen
                      navigation.goBack();

                      // show your navigation loader before biometric prompt or any async work
                      showLoader();

                      // short delay so parent screen is visible before OS biometric prompt
                      setTimeout(async () => {
                        try {
                          // Await the hook — toggleBiometric now only resolves after persistence
                          const ok = await toggleBiometric({
                            userPin: verifiedPin,
                          });

                          if (!ok) {
                            Toast.show({
                              type: "customToast",
                              text1: "Failed to enable fingerprint login.",
                            });
                          }
                        } catch (err) {
                          console.error(
                            "Error enabling biometric after PIN verify:",
                            err
                          );
                          Toast.show({
                            type: "customToast",
                            text1: "Unexpected error enabling fingerprint.",
                          });
                        } finally {
                          // always hide your nav loader when done
                          hideLoader();
                        }
                      }, 220);
                    } catch (err) {
                      console.error(
                        "Error in VerifyLoginPass onSuccess handler:",
                        err
                      );
                      Toast.show({
                        type: "customToast",
                        text1: "Unexpected navigation error.",
                      });
                      hideLoader();
                    }
                  },
                });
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

      {/* Note: No inline <Loader /> here — you're using LoaderScrn via navigation */}
      <BottomListModal
        ref={biometricModalRef}
        title=""
        allowBackdrop={false}
        allowBackGesture={false}
        showCloseIcon={false}
        onModalHide={() => {
          setDisableSwitch(false);
          setShowModal(false);
        }}
        customRender={() => (
          <BottomContent
            title={
              disableSwitch ? "Disable fingerprint?" : "Enabled successfully"
            }
            description={
              disableSwitch
                ? "Are you sure you want to disable fingerprint login?"
                : `Login with ${biometricType} has been enabled successfully`
            }
            singleBtn={!disableSwitch}
            confirmText={disableSwitch ? "Disable" : "Okay"}
            cancelText={disableSwitch ? "No" : ""}
            onCancel={() => {
              biometricModalRef.current?.hide?.();
            }}
            // replace the onConfirm prop in your BottomContent with this:
            onConfirm={async () => {
              if (disableSwitch) {
                // hide the confirmation sheet immediately
                biometricModalRef.current?.hide?.();

                try {
                  // show your navigation-based loader screen
                  showLoader();

                  // wait 2 seconds
                  await new Promise((res) => setTimeout(res, 1000));

                  // perform the disable action
                  await toggleBiometric({ forceDisable: true });
                } catch (err) {
                  console.warn("Error disabling biometric:", err);
                  Toast.show({
                    type: "customToast",
                    text1: "Failed to disable fingerprint login.",
                  });
                } finally {
                  // always hide the nav loader and reset the switch state
                  hideLoader();
                  setDisableSwitch(false);
                }
              } else {
                biometricModalRef.current?.hide?.();
              }
            }}
            headerImage={require("../../../../assets/images/iconlist/success.png")}
            headerImageStyle={{ width: 50, height: 50 }}
            showHeaderImage={false}
            primaryFillsRest={true}
            primaryIsConfirm={true}
            secondaryWidth={130}
          />
        )}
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
