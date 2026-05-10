import { GlobalStyles, Colors } from "../../constants/Colors";
import React, { useRef, useState, useEffect } from "react";
import Spacer from "../../components/themedui/Spacer";
import GlobalAvatar from "../../components/avatar/GlobalAvatar";
import PasscodeInput from "../../components/passwordsInput/PasscodeInput";
import { useRoute } from "@react-navigation/native";
import { useUser } from "../../context/UserContext";
import { Pressable, StyleSheet, View } from "react-native";
import ThemedText from "../../components/themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import MainLoader from "../../components/loaders/MainLoader";
import CustomKeypad from "../../components/custompad/CustomKeypad";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import ErrCardModal from "../../components/modal/ErrCardModal";
import usePinLogin from "../../hooks/login/usePinLogin";
import FpLogin from "./FpLogin";
import { useThemeColors } from "../../context/useThemeColors";
import { useBiometricToggle } from "../../utils/biometrics/useBiometricToggle";

const PassEntry = ({
  mode = "login",
  identifier: passedIdentifier,
  user: passedUser,
  hideHeader = false,
  hideForgotLink = false,
  passLabelText,
  enableLockout = true,
  navigateTo,
  disableBiometric = false,
  singleErrorBtn = false,
  customKeypadVisible = false,
}) => {
  const keypadRef = useRef();
  const passRef = useRef();
  const route = useRoute();
  const { user: routeUserParam } = route.params || {};
  const theme = useThemeColors();
  const routeUser = passedUser ?? routeUserParam;
  const { login, user } = useUser();
  const identifier = passedIdentifier ?? routeUser?.phone ?? routeUser?.email;
  const [showPinInput, setShowPinInput] = useState(customKeypadVisible);

  const { authenticateBiometric } = useBiometricToggle(
    routeUser?.prefs?.usersDocId
  );

  useEffect(() => {
    if (customKeypadVisible) {
      setShowPinInput(true);
    }
  }, [customKeypadVisible]);

  const { logout } = useUser();

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
    } catch (err) {
      Alert.alert("Logout Failed", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTryAgain = () => {
    closeModal();

    if (!modal.isSuccess) {
      keypadRef?.current?.show?.();
    }
  };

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
    disableBiometric
  );

  const handleBiometricAuthenticated = (pin) => {
    handleCompletePin(pin);
  };

  return (
    <>
      <Spacer height={5} />

      <ThemedScrolled style={GlobalStyles.allContainer}>
        {!hideHeader && (
          <View style={styles.wrapper}>
            <GlobalAvatar width={70} height={70} />
            {maskedPhone && (
              <View style={styles.accountRow}>
                <ThemedText style={styles.accountText}>
                  {maskedPhone.slice(1, 4)}
                </ThemedText>
                {renderHiddenAcnt(4)}
                <ThemedText style={styles.accountText}>
                  {maskedPhone.slice(-4)}
                </ThemedText>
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
                onSingleComplete={handleCompletePin}
                onForgotPress={handleLogout}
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

        {!disableBiometric && isBiometricEnabled && (
          <View style={[styles.bottomToggle, { flexDirection: "row" }]}>
            {mode === "unlock" && (
              <Pressable
                onPress={handleLogout}
                android_ripple={{
                  color: theme.ripple,
                  borderless: false,
                  radius: 300,
                }}
              >
                <ThemedText style={styles.link}>Switch account |</ThemedText>
              </Pressable>
            )}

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
                  ? "Verify by fingerprint instead"
                  : "Verify by PIN instead"}
              </ThemedText>
            </Pressable>
          </View>
        )}
      </ThemedScrolled>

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

      <ErrCardModal
        visible={modal.visible}
        onConfirm={handleTryAgain}
        title={modal.isSuccess ? "Success" : "Error"}
        description={modal.desc}
        cancelText={modal.isSuccess ? null : "Forget PIN"}
        confirmText={
          modal.isSuccess ? null : singleErrorBtn ? "Got It" : "Try Again"
        }
        singleBtn={!modal.isSuccess && singleErrorBtn}
        allowBackdropDismiss={false}
        allowBackGestureDismiss={false}
        hideButtons={modal.isSuccess}
        isSuccess={modal.isSuccess}
        image={modal.image}
      />

      {loading && <MainLoader visible={loading} preventBackGesture />}
    </>
  );
};

export default PassEntry;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  bottomToggle: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
  },

  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  accountText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Light",
  },

  asterikRow: {
    flexDirection: "row",
    marginHorizontal: 3,
    fontFamily: "Poppins-Light",
    marginBottom: 5,
  },
  donthaveCnt: {
    flexDirection: "row",
    alignItems: "center",
  },
  donthaveTxt: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  link: {
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginLeft: 5,
  },
});
