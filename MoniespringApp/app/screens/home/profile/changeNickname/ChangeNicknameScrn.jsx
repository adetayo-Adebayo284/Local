import React, { useState, useRef, useEffect } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  InteractionManager,
} from "react-native";
import { useThemeColors } from "../../../../context/useThemeColors";
import { Colors, GlobalStyles } from "../../../../constants/Colors";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import { spacing } from "../../../../utils/responsive/Spacing";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { useIdentity } from "../../../../context/user/hooks/useIdentity";
import BottomListModal from "../../../../components/modal/BottomListModal";
import BottomContent from "../../../../components/modal/BottomContent";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import FontSizes from "../../../../constants/FontSize";
import Spacer from "../../../../components/themedui/Spacer";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";
import GlobalInputBx from "../../../../components/input/GlobalInputBx";
import AmountHeader from "../../../../components/amountbox/AmountHeader";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import GlobalAvatar from "../../../../components/avatar/GlobalAvatar";
import { ModalActions } from "../../../../components/customBottmSheet/utils/ModalActions";

const ChangeNicknameScrn = () => {
  const theme = useThemeColors();
  const navigation = useNavigation();

  const { user, updateUserNickname, setUser } = useUser();
  const { trueIdentity } = useIdentity() || {};
  const successModalRef = useRef();

  const isMounted = useRef(false);
  const isFocused = useIsFocused();

  const initial =
    user?.userNickname || (trueIdentity?.first_name || "").trim() || "";
  const [nickname, setNickname] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("Nickname cannot be empty");
  const [errorVisible, setErrorVisible] = useState(false);

  const handleSucess = (retryCallback = () => {}) => {
    const actionId = `error_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();

        retryCallback();
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbgOut: false,
      dbg: false,
      dbgPan: false,
      sheetType: "changeNicknameSuc",
    });
  };

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleSave = async () => {
    Keyboard.dismiss();
    await new Promise((resolve) => setTimeout(resolve, 250));

    const trimmed = String(nickname || "").trim();

    if (trimmed.length === 0) {
      setErrorMessage("Nickname cannot be empty");
      setErrorVisible(true);
      return;
    }

    setErrorVisible(false);
    setSaving(true);

    try {
      // write to server only (do NOT apply locally yet)
      const res = await updateUserNickname(trimmed, {
        refresh: false,
        delayLocalUpdate: false,
        applyLocally: false,
      });

      if (!res.ok) {
        throw res.error || new Error("Failed to save. Try again.");
      }

      try {
        setUser((prev) => ({ ...(prev || {}), userNickname: trimmed }));
        setNickname(trimmed);
      } catch (e) {
        console.warn("Failed to apply nickname locally after save:", e);
      }

      if (isMounted.current && isFocused) {
        InteractionManager.runAfterInteractions(() => {
          // double rAF to ensure painted frame
          requestAnimationFrame(() =>
            requestAnimationFrame(() => handleSucess())
          );
        });
      } else {
      }
    } catch (err) {
      setErrorMessage(err?.message || "Failed to save. Try again.");
      setErrorVisible(true);
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    user?.userNickname?.trim() ||
    (trueIdentity?.first_name || "").trim() ||
    "User";

  const currentNickname =
    user?.userNickname?.trim() || (trueIdentity?.first_name || "").trim() || "";

  const finalNickname =
    nickname.trim().length > 0 && nickname.trim() !== currentNickname;

  return (
    <>
      <ThemedScrolled
        style={[
          { backgroundColor: theme.bgPrimary },
          GlobalStyles.allContainer,
        ]}
        contentContainerStyle={{ alignItems: "center" }}
      >
        <GlobalAvatar height={100} width={100} />
        <Spacer height={20} />

        <AmountHeader
          title={`Hi, ${displayName}`}
          style={[styles.amountHeader, { fontSize: FontSizes.lg }]}
        />

        <Spacer height={15} />

        <ThemedCard style={styles.wrapper}>
          <GlobalInputBx
            placeholder="Enter your nickname"
            style={{ marginTop: 10 }}
            value={nickname}
            onChangeText={(text) => {
              setNickname(text);
              if (errorVisible && text.trim().length > 0) {
                setErrorVisible(false);
              }
            }}
            maxLength={30}
            autoCapitalize="none"
            keyboardType="default"
            autoCorrect={false}
            autoComplete="off"
            errorMessage={errorMessage}
            errorTextColor={Colors.warning}
            errorVisible={errorVisible}
            padding={0}
            allowAllCharacters={true}
          />

          <Spacer height={15} />

          <ThemedBtn
            title="Save Nickname"
            style={{ width: "100%" }}
            loading={saving}
            onPress={handleSave}
            disabled={!finalNickname || saving}
          />
        </ThemedCard>

        <Spacer height={60} />
      </ThemedScrolled>

      <BottomListModal
        ref={successModalRef}
        allowBackdrop={true}
        allowBackGesture={true}
        customRender={() => (
          <BottomContent
            title="Success"
            description="Nickname updated successfully"
            confirmText="Okay"
            onConfirm={() => successModalRef.current?.hide?.()}
            singleBtn={true}
          />
        )}
      />
    </>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    alignItems: "flex-start",
    borderRadius: 12,
    padding: spacing.pH10,
  },
  amountHeader: {},
  avatarText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default ChangeNicknameScrn;
