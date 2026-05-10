import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Text, ActivityIndicator } from "react-native";
import { useThemeColors } from "../../../../context/useThemeColors";
import AmountHeader from "../../../../components/amountbox/AmountHeader";
import { Colors, GlobalStyles } from "../../../../constants/Colors";
import { AvatarFileIds } from "./service/AvatarData";
import {
  CameraIc,
  AlbumIc,
} from "../../../../components/icons/globalicons/ExtraIcons";

import { useUser } from "../../../../context/user/usercontext/UserContext";
import useAvatarSelection from "./hooks/useAvatarSelection";
import { setUserAvatar } from "../../../../context/user/usercontext/userProfile";
import PaymentStatusActions from "../../../../components/modal/paymentpin/components/PaymentStatusActions";
import GlobalAvatar from "../../../../components/avatar/GlobalAvatar";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import Spacer from "../../../../components/themedui/Spacer";
import BottomListModal from "../../../../components/modal/BottomListModal";
import BottomContent from "../../../../components/modal/BottomContent";
import ThemedView from "../../../../components/themedui/ThemedView";
import usePreloadedAvatars from "./hooks/usePreloadedAvatars";
import AvatarCarousel from "./components/AvatarCarousel";
import uploadToAppwrite from "./service/uploadToAppwrite";

const ChangeAvatarScrn = () => {
  const theme = useThemeColors();
  const { avatars, loading, error } = usePreloadedAvatars(AvatarFileIds);
  const { user, avatar, setAvatar } = useUser();

  // modal ref + content state
  const errorModalRef = useRef();
  const [errorModalData, setErrorModalData] = useState({
    title: "Error",
    description: "Something went wrong. Try again.",
  });

  // persist function passed to hook (wrap your existing service)
  const persistFn = useCallback(async (userArg, avatarUri) => {
    return await setUserAvatar(userArg, avatarUri);
  }, []);

  // onSuccess: update global avatar AFTER hook marks selected
  const onSuccess = useCallback(
    (item /*, persistResult */) => {
      setAvatar({ uri: item.uri });
    },
    [setAvatar]
  );

  const {
    loadingItemId,
    selectedItemId,
    lastError,
    isUploading,
    onSelectAvatar,
    setSelectedItemId,
    clearError,
    onPickFromAlbum,
    onTakePhoto,
  } = useAvatarSelection({
    user,
    currentAvatarUri:
      avatar?.uri || (typeof avatar === "string" ? avatar : null),
    persistFn,
    uploadFn: uploadToAppwrite,
    onSuccess,
    minSpinnerMs: 1500,
  });

  // show error modal when hook reports lastError
  useEffect(() => {
    if (!lastError) return;
    setErrorModalData({
      title: lastError.title || "Error",
      description: lastError.message || "Something went wrong. Try again.",
    });
    errorModalRef.current?.show?.();
  }, [lastError]);

  // initialize selectedItemId from loaded avatars + current global avatar
  useEffect(() => {
    if (!avatars || avatars.length === 0) return;
    const currentUri =
      avatar && (avatar.uri || (typeof avatar === "string" ? avatar : null));
    if (!currentUri) return;
    const match = avatars.find((a) => a.uri === currentUri);
    if (match) setSelectedItemId(String(match.id));
  }, [avatars, avatar, setSelectedItemId]);

  // at top of ChangeAvatarScrn
  const [localUploadLock, setLocalUploadLock] = useState(false);

  const handlePressAvatar = useCallback(
    (item) => {
      if (isUploading || !!loadingItemId || localUploadLock) return;

      // optimistic selection so UI updates immediately
      setSelectedItemId(String(item.id));

      // lock to block ultra-fast repeated taps
      setLocalUploadLock(true);

      try {
        onSelectAvatar(item);
      } catch (err) {
        setLocalUploadLock(false);
      }
    },
    [
      isUploading,
      loadingItemId,
      localUploadLock,
      onSelectAvatar,
      setSelectedItemId,
    ]
  );

  useEffect(() => {
    if (!localUploadLock) return;
    if (!isUploading && !loadingItemId) {
      setLocalUploadLock(false);
    }
  }, [isUploading, loadingItemId, localUploadLock]);

  const avatarUploadAction = [
    {
      id: "fromAlbum",
      label: "From album",
      icon: <AlbumIc />,
      onPress: () => {
        if (isUploading || loadingItemId) return;
        onPickFromAlbum();
      },
      disabled: isUploading || !!loadingItemId,
    },
    {
      id: "fromCamera",
      label: "Take a photo",
      icon: <CameraIc />,
      onPress: () => {
        if (isUploading || loadingItemId) return;
        onTakePhoto();
      },
      disabled: isUploading || !!loadingItemId,
    },
  ];

  return (
    <>
      <ThemedScrolled
        style={[
          { backgroundColor: theme.bgSecondary, borderRadius: 10 },
          GlobalStyles.allContainer,
        ]}
        contentContainerStyle={{ alignItems: "center" }}
      >
        <GlobalAvatar
          height={100}
          width={100}
          loading={isUploading || !!loadingItemId}
        />

        <Spacer />

        <PaymentStatusActions actions={avatarUploadAction} />

        <Spacer />

        <ThemedView style={styles.avatarWrapper}>
          <AmountHeader title="Choose Avatar" />

          {!loading && avatars.length > 0 && (
            <AvatarCarousel
              data={avatars.map((a) => ({ id: a.id, uri: a.uri }))}
              itemSize={60}
              spacing={12}
              centerFirstItem={false}
              snap={false}
              contentPadding={10}
              imageResizeMode="contain"
              onPressItem={handlePressAvatar}
              isUploading={isUploading}
              vPadding={16}
              showDots={true}
              dotsHeight={18}
              maxScale={1.05}
              loadingItemId={loadingItemId}
              selectedItemId={selectedItemId}
            />
          )}

          {loading && (
            <View
              style={styles.loaderWrapper}
              accessible
              accessibilityRole="progressbar"
            >
              <ActivityIndicator size="large" color={theme.constColor} />
            </View>
          )}

          {error && (
            <View style={styles.errorWrapper}>
              <Text style={{ color: Colors.warning }}>
                Error loading avatars
              </Text>
            </View>
          )}
        </ThemedView>
      </ThemedScrolled>

      <BottomListModal
        ref={errorModalRef}
        allowBackdrop={false}
        allowBackGesture={false}
        customRender={({ handleClose }) => (
          <BottomContent
            title={errorModalData.title}
            description={errorModalData.description}
            confirmText="Okay"
            onConfirm={() => {
              handleClose();
              clearError();
            }}
            singleBtn={true}
          />
        )}
      />
    </>
  );
};

export default ChangeAvatarScrn;

const styles = StyleSheet.create({
  avatarWrapper: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    width: "100%",
  },
  loaderWrapper: {
    marginTop: 12,
    paddingVertical: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  errorWrapper: {
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
