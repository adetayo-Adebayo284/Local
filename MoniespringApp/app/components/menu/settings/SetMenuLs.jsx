import React, { useState, useRef } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import ThemedCard from "../../themedui/ThemedCard";
import SetItemBtn from "./SetItemBtn";
import RightAr from "../../icons/seticons/RightAr";
import CardModal from "../../modal/CardModal";
import BottomListModal from "../../modal/BottomListModal";
import MainLoader from "../../loaders/MainLoader";
import FpLogin from "../../../screens/login/FpLogin";
import { useThemeColors } from "../../../context/useThemeColors";
import { useUser } from "../../../context/UserContext";
import { useBiometricToggle } from "../../../utils/biometrics/useBiometricToggle";
import IconsMap from "../../icons/IconsMap";
import { spacing } from "../../../utils/responsive/Spacing";

import {
  shouldShowBiometricModal,
  saveBiometricModalDismissedTime,
} from "../../../utils/biometrics/loginBiometricReminder";

const SetMenuLs = React.memo(({ menuData, showIcons = true }) => {
  const theme = useThemeColors();
  const navigation = useNavigation();
  const modalRef = useRef();

  const [loading, setLoading] = useState(false);
  const [modalState, setModalState] = useState({
    visible: false,
    title: "",
    description: "",
    cancelText: "",
    confirmText: "",
    singleBtn: false,
    singleBtnWidth: null,
    allowBackdropDismiss: true,
    allowBackGestureDismiss: true,
    onConfirm: null,
  });

  const { logout, user } = useUser();
  const usersDocId = user?.usersDocId ?? null;
  const { isEnabled, toggleBiometric } = useBiometricToggle(usersDocId);

  const showLoadingThenShowModal = async () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      modalRef.current?.show();
    }, 1000);
  };

  const openLogoutModal = () => {
    setModalState({
      visible: true,
      title: "Log Out",
      description: "Are you sure you want to log out?",
      cancelText: "Cancel",
      confirmText: "Yes",
      singleBtn: false,
      singleBtnWidth: null,
      allowBackdropDismiss: false,
      allowBackGestureDismiss: true,
      onConfirm: handleLogout,
    });
  };

  const logoutErrModal = () => {
    setModalState({
      visible: true,
      title: "No Network Connection",
      description: "Please check your network settings and try again?",
      cancelText: "",
      confirmText: "Okay",
      singleBtn: true,
      singleBtnWidth: 200,
      allowBackdropDismiss: false,
      allowBackGestureDismiss: true,
      onConfirm: handleLogoutErr,
    });
  };

  const openBiometricSuccessModal = () => {
    setModalState({
      visible: true,
      title: "",
      description: "Enabled successfully",
      cancelText: "",
      confirmText: "Okay",
      singleBtn: true,
      singleBtnWidth: 220,
      allowBackdropDismiss: false,
      allowBackGestureDismiss: false,
      onConfirm: handleBiometricSuccessConfirm,
    });
  };

  const handleLogout = async () => {
    setModalState((prev) => ({ ...prev, visible: false }));
    setLoading(true);
    try {
      await logout();
    } catch (err) {
      Alert.alert("Logout Failed", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFpProceed = async () => {
    setLoading(true);
    const result = await toggleBiometric();
    setLoading(false);

    modalRef.current?.hide();

    if (result) {
      setTimeout(() => {
        openBiometricSuccessModal();
      }, 300);
    }
  };

  const handleBiometricSuccessConfirm = async () => {
    setModalState((prev) => ({ ...prev, visible: false }));
    setLoading(true);
    try {
      await logout();
    } catch (err) {
      Alert.alert("Logout Failed", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutPress = async () => {
    if (!isEnabled) {
      const shouldShow = await shouldShowBiometricModal();
      if (shouldShow) {
        showLoadingThenShowModal();
      } else {
        openLogoutModal();
      }
    } else {
      openLogoutModal();
    }
  };
  return (
    <View>
      {menuData.map((section, sectionIndex) => {
        section.items.forEach((item) => {});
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

              return (
                <SetItemBtn
                  key={item.id}
                  item={item}
                  iconComponent={IconResolved}
                  title={item.title}
                  ArrowIcon={
                    item.toggleFp || item.isLogout
                      ? null
                      : () => <RightAr size={16} style={{ marginLeft: 8 }} />
                  }
                  toggleFp={item.toggleFp}
                  onPress={() => {
                    if (item.toggleFp) return;
                    if (item.isLogout) {
                      handleLogoutPress();
                    } else if (item.screen) {
                      navigation.navigate(item.screen);
                    }
                  }}
                  ripple={
                    item.isLogout && {
                      color: theme.log,
                      borderless: false,
                      radius: 400,
                    }
                  }
                />
              );
            })}
          </ThemedCard>
        );
      })}

      <CardModal
        visible={modalState.visible}
        onConfirm={() => {
          modalState.onConfirm?.();
        }}
        onCancel={() => setModalState((prev) => ({ ...prev, visible: false }))}
        title={modalState.title}
        description={modalState.description}
        cancelText={modalState.cancelText}
        confirmText={modalState.confirmText}
        singleBtn={modalState.singleBtn}
        singleBtnWidth={modalState.singleBtnWidth}
        allowBackdropDismiss={modalState.allowBackdropDismiss}
        allowBackGestureDismiss={modalState.allowBackGestureDismiss}
        showCloseIcon={false}
      />

      <BottomListModal
        ref={modalRef}
        title=""
        allowBackdrop={false}
        allowBackGesture={false}
        onClosePress={async () => {
          await saveBiometricModalDismissedTime();
          handleLogout();
        }}
        customRender={() => (
          <FpLogin
            showSubdescription={true}
            subdescriptionText="Biometric Login"
            descriptionText="Login quickly and securely with the biometrics stored on this device."
            buttonTitle="Proceed"
            onPress={handleFpProceed}
            buttonWidth={"90%"}
            imageSource={require("../../../../assets/images/iconlist/fp.png")}
          />
        )}
      />

      <MainLoader visible={loading} preventBackGesture={true} />
    </View>
  );
});

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.pV12,
    borderRadius: 10,
    paddingHorizontal: spacing.pH16,
  },
  logoutSection: {
    padding: 8,
    marginTop: spacing.pH20,
    borderRadius: 12,
  },
});

export default SetMenuLs;
