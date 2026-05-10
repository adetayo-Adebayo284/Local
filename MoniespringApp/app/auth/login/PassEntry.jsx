import { GlobalStyles } from "../../constants/Colors";
import React, { useState, useEffect, useRef } from "react";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useUser } from "../../context/user/usercontext/UserContext";
import { Pressable, View, Image } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import { useBiometricToggle } from "../../screens/settings/loginsettings/biometrics/useBiometricToggle";
import { formatPassEntryDesc } from "../utils/authUtil";
import { useLoader } from "../../components/loaders/hooks/useLoader";
import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";

import Spacer from "../../components/themedui/Spacer";
import GlobalAvatar from "../../components/avatar/GlobalAvatar";
import PasscodeInput from "../../components/passwordsInput/PasscodeInput";
import ThemedText from "../../components/themedui/ThemedText";
import CustomKeypad from "../../components/custompad/CustomKeypad";
import ThemedView from "../../components/themedui/ThemedView";
import usePinLogin from "../hooks/usePinLogin";
import FpLogin from "./FpLogin";
import styles from "../styles/loginstyle";

const PassEntry = ({
  mode = "login",
  identifier: passedIdentifier,
  user: passedUser,
  hideHeader = false,
  hideForgotLink = false,
  passLabelText,
  enableLockout = true,
  navigateTo,
  onSuccess,
  disableBiometric = false,
  singleErrorBtn = false,
  customKeypadVisible = false,
  showSwitchAcnt = true,
  replaceOnSuccess,
}) => {

  const navigation = useNavigation();
  const keypadRef = useRef();
  const passRef = useRef();
  const route = useRoute();
  const { user: routeUserParam } = route.params || {};
  const routeUser = passedUser ?? routeUserParam;
  const isPreview = route.params?.preview === true;
  const theme = useThemeColors();

  const showLoader = (dbg = true) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const replaceFlag =
    typeof replaceOnSuccess !== "undefined"
      ? replaceOnSuccess
      : !!route.params?.replaceOnSuccess;

  const { login, user } = useUser();

  const identifier = passedIdentifier ?? routeUser?.phone ?? routeUser?.email;
  const [showPinInput, setShowPinInput] = useState(customKeypadVisible);

  const { authenticateBiometric } = useBiometricToggle(
    routeUser?.prefs?.usersDocId
  );

  const {
    modal,
    loading,
    setLoading,
    handleCompletePin,
    closeModal,
    maskedPhone,
    renderHiddenAcnt,
    isBiometricEnabled,
    loadingBiometric,
    tryBiometricAuth,
  } = usePinLogin(
    login,
    identifier,
    passRef,
    keypadRef,
    authenticateBiometric,
    mode,
    routeUser?.$id,
    enableLockout,
    navigateTo,
    disableBiometric,
    onSuccess,
    replaceFlag,
    showLoader,
    hideLoader
  );

  useEffect(() => {
    if (customKeypadVisible) {
      setShowPinInput(true);
    }
  }, [customKeypadVisible]);

  // ──────────────────────────────────────────────────────────────
  // NEW: Show BottomSheetModalScreen instead of BottomListModal
  // ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!modal?.visible) return;

    const actionId = `passentry_modal_${Date.now()}`;

    const contentProps = {
      sheetTitle: modal.isSuccess ? "Success" : "Error",
      sheetDescription: formatPassEntryDesc(modal.desc),
      headerImage: modal.headerImage ?? null,
      showHeaderImage: !modal.image && !!modal.headerImage,
      headerImageStyle: { width: 45, height: 45 },
      lottieSource: modal.image ?? null,
      showLottie: !!modal.image && !modal.headerImage,

      showButtons: modal.isSuccess ? false : true,
      singleBtn: modal.isSuccess ? true : singleErrorBtn ? true : false,
      confirmText: modal.isSuccess
        ? "Okay"
        : singleErrorBtn
        ? "Got It"
        : "Try Again",
      cancelText: modal.isSuccess ? null : "Forget PIN",
      primaryFillsRest: true,
      primaryIsConfirm: true,
      secondaryWidth: 130,
    };


    ModalActions[actionId] = {
      onConfirm: async () => {
        if (!modal.isSuccess && !singleErrorBtn) {
          try {
            passRef?.current?.resetInputs?.();
          } catch (e) {
            console.warn("[PassEntry] failed to reset pass input:", e);
          }
          await ModalActions[actionId]?.closeSheet?.();
          setTimeout(() => keypadRef?.current?.show?.(), 150);
        } else {
          await ModalActions[actionId]?.closeSheet?.();
        }
      },
      onCancel: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        setTimeout(() => {
          navigation.navigate("PassRecStart", {
            phonePrefill: identifier,
          });
        }, 60);
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps,
      dbgOut: true,
      dbgPan: true,
      dbg: true,
      sheetHeight: 300,
    });

    // Auto-hide success modal after 1.5s
    if (modal.isSuccess) {
      const timer = setTimeout(() => {
        ModalActions[actionId]?.closeAndGoBack?.();
      }, 1500);
      return () => clearTimeout(timer);
    }

    // Cleanup
    return () => {
      if (ModalActions[actionId]) delete ModalActions[actionId];
    };
  }, [
    modal?.visible,
    modal?.isSuccess,
    modal?.desc,
    modal?.image,
    modal?.headerImage,
    singleErrorBtn,
    identifier,
  ]);

  const { logout } = useUser();

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
    } catch (err) {
      alert("Logout Failed: " + (err?.message ?? err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgetPass = () => {
    navigation.navigate("PassRecStart", {
      phonePrefill: identifier,
    });
  };

  const handleBiometricAuthenticated = (pin) => {
    if (!user && !routeUser) return;
    handleCompletePin(pin);
  };

  const getAvatarFromGender = (gender) => {
    const g = gender?.toLowerCase?.();
    if (g === "male") return require("../../../assets/images/avatard/male.png");
    if (g === "female")
      return require("../../../assets/images/avatard/female.png");
    return require("../../../assets/images/avatard/default.png");
  };

  const maskPhone = (phoneOrEmail) => {
    if (!phoneOrEmail) return null;
    if (String(phoneOrEmail).includes("@")) return phoneOrEmail;
    let normalized = (phoneOrEmail + "").replace(/\D/g, "");
    if (normalized.length === 10) normalized = "0" + normalized;
    if (normalized.length !== 11) return phoneOrEmail;
    const start = normalized.slice(0, 3);
    const end = normalized.slice(-4);
    return `${start}****${end}`;
  };

  const previewAvatarSource = routeUser
    ? routeUser.avatar
      ? { uri: routeUser.avatar }
      : getAvatarFromGender(routeUser.gender)
    : null;

  const displayMaskedPhone = isPreview
    ? maskPhone(routeUser?.phone ?? routeUser?.email)
    : maskedPhone;

  return (
    <>
      <ThemedView style={[GlobalStyles.allContainer, { paddingVertical: 0 }]}>
        {!hideHeader && (
          <View style={styles.wrapper}>
            {isPreview && routeUser ? (
              <Image
                source={previewAvatarSource}
                style={{ width: 70, height: 70, borderRadius: 35 }}
                resizeMode="cover"
              />
            ) : (
              <GlobalAvatar width={70} height={70} />
            )}

            {displayMaskedPhone && (
              <View style={styles.accountRow}>
                {displayMaskedPhone.includes("@") ? (
                  <ThemedText style={styles.accountText}>
                    {displayMaskedPhone}
                  </ThemedText>
                ) : (
                  (() => {
                    const digitsOnly = String(displayMaskedPhone).replace(
                      /\D/g,
                      ""
                    );
                    const start = digitsOnly.slice(0, 3);
                    const end = digitsOnly.slice(-4);
                    return (
                      <>
                        <ThemedText style={styles.accountText}>
                          {start}
                        </ThemedText>
                        {renderHiddenAcnt(4)}
                        <ThemedText style={styles.accountText}>
                          {end}
                        </ThemedText>
                      </>
                    );
                  })()
                )}
              </View>
            )}
          </View>
        )}

        <Spacer height={15} />
        {loadingBiometric ? null : (
          <>
            {(customKeypadVisible || !isBiometricEnabled || showPinInput) && (
              <PasscodeInput
                ref={passRef}
                keypadRef={keypadRef}
                passLabel={passLabelText ?? "Enter PIN to login"}
                groupMode="A"
                pinLength={6}
                showForgotLink={!hideForgotLink}
                showToggleEye={mode !== "unlock"}
                onSingleComplete={(pin) => {
                  if (!user && !routeUser) return;
                  handleCompletePin(pin);
                }}
                onForgotPress={handleForgetPass}
              />
            )}

            {!disableBiometric && isBiometricEnabled && !showPinInput && (
              <FpLogin
                onAuthenticated={handleBiometricAuthenticated}
                userId={routeUser?.prefs?.usersDocId}
                onFallback={() => setShowPinInput(true)}
              />
            )}
          </>
        )}

        <Spacer />

        {(mode === "unlock" || (!disableBiometric && isBiometricEnabled)) && (
          <View style={[styles.bottomToggle, { flexDirection: "row" }]}>
            {mode === "unlock" && showSwitchAcnt && (
              <Pressable
                onPress={handleLogout}
                android_ripple={{
                  color: theme.ripple,
                  borderless: false,
                  radius: 300,
                }}
              >
                <ThemedText style={styles.link}>Switch account </ThemedText>
              </Pressable>
            )}

            {!disableBiometric && isBiometricEnabled ? (
              <Pressable
                onPress={async () => {
                  if (showPinInput) {
                    setShowPinInput(false);
                    await tryBiometricAuth();
                  } else {
                    setShowPinInput(true);
                  }
                }}
                android_ripple={{
                  color: theme.ripple,
                  borderless: false,
                  radius: 300,
                }}
              >
                <ThemedText style={styles.link}>
                  {showPinInput
                    ? "| Verify by fingerprint instead"
                    : "| Verify by PIN instead"}
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        )}
      </ThemedView>

      {loadingBiometric
        ? null
        : (customKeypadVisible || !isBiometricEnabled || showPinInput) && (
            <CustomKeypad
              initialVisible={true}
              ref={keypadRef}
              onKeyPress={(val) => {
                passRef.current?.handleKeyPress?.(val);
              }}
              onDelete={() => {
                passRef.current?.handleDelete?.();
              }}
            />
          )}
    </>
  );
};

export default PassEntry;
