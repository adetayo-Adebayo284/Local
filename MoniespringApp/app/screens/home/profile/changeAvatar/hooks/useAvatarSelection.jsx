import { useCallback, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";

export default function useAvatarSelection({
  user,
  currentAvatarUri = null,
  persistFn,
  uploadFn = null,
  onSuccess,
  minSpinnerMs = 1500,
}) {
  if (typeof persistFn !== "function") {
    throw new Error("useAvatarSelection: persistFn is required");
  }

  const [loadingItemId, setLoadingItemId] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [lastError, setLastError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const clearError = useCallback(() => setLastError(null), []);

  async function uriToBlobWithFallback(uri, mime = "image/jpeg") {
    try {
      const resp = await fetch(uri);
      if (resp.blob) {
        const blob = await resp.blob();
        if (blob) return blob;
      }
    } catch {
      // fallback below
    }

    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const dataUrl = `data:${mime};base64,${base64}`;
      const resp2 = await fetch(dataUrl);
      const blob2 = await resp2.blob();
      return blob2;
    } catch (err) {
      throw err;
    }
  }

  const callPersist = useCallback(
    async (id, avatarUri, item) => {
      try {
        setLastError(null);
        setLoadingItemId(id);

        const persistPromise = persistFn(user, avatarUri);
        const minDelay = new Promise((res) => setTimeout(res, minSpinnerMs));
        const [persistRes] = await Promise.all([persistPromise, minDelay]);

        if (persistRes && persistRes.ok) {
          setSelectedItemId(id);
          setLoadingItemId(null);
          if (typeof onSuccess === "function") {
            try {
              onSuccess(item, persistRes);
            } catch (e) {
              // swallow
            }
          }
          return { ok: true, result: persistRes };
        } else {
          const err =
            (persistRes && persistRes.error) || new Error("persist failed");
          setLastError({
            title: "Failed",
            message: err?.message || "Could not update avatar",
          });
          setLoadingItemId(null);
          return { ok: false, error: err };
        }
      } catch (err) {
        setLastError({
          title: "Error",
          message: err?.message || "Something went wrong",
        });
        setLoadingItemId(null);
        return { ok: false, error: err };
      }
    },
    [minSpinnerMs, persistFn, user, onSuccess]
  );

  // replace your current onSelectAvatar with this
  const onSelectAvatar = useCallback(
    async (item) => {
      if (!item || !item.uri) return;
      const id = String(item.id ?? item.fileId ?? item.uri);

      // If the same item already selected, ignore
      if (selectedItemId && String(selectedItemId) === id) return;

      // Guard: if an upload is already in progress, ignore immediately
      if (isUploading || loadingItemId) return;
      setIsUploading(true);
      setLoadingItemId(id);

      try {
        const res = await callPersist(id, item.uri, item);
        return res;
      } finally {
        setIsUploading(false);
        if (loadingItemId === id) {
          setLoadingItemId(null);
        }
      }
    },
    // include these deps so the callback is stable and sees the latest states
    [selectedItemId, isUploading, loadingItemId, callPersist]
  );

  const handleLocalPick = useCallback(
    async (localUri) => {
      if (!localUri) return { ok: false, error: new Error("no uri") };

      // show spinner immediately for local upload
      setIsUploading(true);
      const tempId = `custom-temp-${Date.now()}`;
      setLoadingItemId(tempId);

      try {
        if (typeof uploadFn === "function") {
          let uploadRes = await uploadFn(localUri, user?.$id).catch((e) => ({
            ok: false,
            error: e,
          }));

          if (!uploadRes || !uploadRes.ok) {
            try {
              const blob = await uriToBlobWithFallback(localUri);
              uploadRes = await uploadFn(localUri, blob).catch((e) => ({
                ok: false,
                error: e,
              }));
            } catch (blobErr) {
              const err = blobErr || new Error("upload failed");
              setLastError({
                title: "Upload failed",
                message: err?.message || "Could not upload image. Try again.",
              });
              setLoadingItemId(null);
              setIsUploading(false);
              return { ok: false, error: err };
            }
          }

          if (!uploadRes || !uploadRes.ok) {
            const err =
              (uploadRes && uploadRes.error) || new Error("upload failed");
            setLastError({
              title: "Upload failed",
              message: err?.message || "Could not upload image. Try again.",
            });
            setLoadingItemId(null);
            setIsUploading(false);
            return { ok: false, error: err };
          }

          const remoteUri = uploadRes.uri;
          const id = `custom-${Date.now()}`;
          const customItem = { id, uri: remoteUri };

          // callPersist will set the final loadingItemId and clear it when done
          const persistRes = await callPersist(id, remoteUri, customItem);
          setIsUploading(false);
          return persistRes;
        }

        const id = `custom-${Date.now()}`;
        const customItem = { id, uri: localUri };
        const persistRes = await callPersist(id, localUri, customItem);
        setIsUploading(false);
        return persistRes;
      } catch (err) {
        setLastError({
          title: "Error",
          message: err?.message || "Could not upload image",
        });
        setLoadingItemId(null);
        setIsUploading(false);
        return { ok: false, error: err };
      }
    },
    [uploadFn, callPersist, user]
  );

  // const getMediaImages = () => {
  //   if (ImagePicker?.MediaTypeOptions?.Images)
  //     return ImagePicker.MediaTypeOptions.Images;
  //   if (ImagePicker?.MediaType?.Images) return ImagePicker.MediaType.Images;
  //   if (ImagePicker?.MediaTypeOptions) return ImagePicker.MediaTypeOptions;
  //   if (ImagePicker?.MediaType) return ImagePicker.MediaType;
  //   return undefined;
  // };

  // safer getMediaImages() — put this in useAvatarSelection (replace existing)
  const getMediaImages = () => {
    // Prefer the new explicit enum, then fall back to older exports, then string fallback
    if (ImagePicker && ImagePicker.MediaType && ImagePicker.MediaType.Images) {
      return ImagePicker.MediaType.Images;
    }
    if (
      ImagePicker &&
      ImagePicker.MediaTypeOptions &&
      ImagePicker.MediaTypeOptions.Images
    ) {
      return ImagePicker.MediaTypeOptions.Images;
    }
    // Some versions expose the enum as strings or entire object — return a safe fallback:
    if (ImagePicker && ImagePicker.MediaType) return ImagePicker.MediaType;
    if (ImagePicker && ImagePicker.MediaTypeOptions)
      return ImagePicker.MediaTypeOptions;
    // final fallback: the string 'Images' works on many old/new versions
    return "Images";
  };

  const onPickFromAlbum = useCallback(async () => {
    try {
      const permRes = await ImagePicker.requestMediaLibraryPermissionsAsync();
      const granted =
        permRes?.status === "granted" ||
        permRes?.granted === true ||
        permRes?.status === "limited";
      if (!granted) {
        setLastError({
          title: "Permission required",
          message: "Allow access to your photos to select an avatar.",
        });
        return { ok: false, error: new Error("permission_denied") };
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: getMediaImages(),
        quality: 0.85,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (result?.cancelled === true || result?.canceled === true)
        return { ok: false, cancelled: true };

      const pickedUri = result?.uri || result?.assets?.[0]?.uri;
      if (!pickedUri) {
        setLastError({
          title: "Pick failed",
          message: "No image returned from picker.",
        });
        return { ok: false, error: new Error("no_uri_returned") };
      }

      setSelectedItemId(null);
      return await handleLocalPick(pickedUri);
    } catch (err) {
      setLastError({
        title: "Error",
        message: err?.message || "Could not pick image",
      });
      return { ok: false, error: err };
    }
  }, [handleLocalPick]);

  const onTakePhoto = useCallback(async () => {
    try {
      const permRes = await ImagePicker.requestCameraPermissionsAsync();
      const granted =
        permRes?.status === "granted" || permRes?.granted === true;
      if (!granted) {
        setLastError({
          title: "Permission required",
          message: "Allow access to your camera to take a photo.",
        });
        return { ok: false, error: new Error("permission_denied") };
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: getMediaImages(),
        quality: 0.85,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (result?.cancelled === true || result?.canceled === true)
        return { ok: false, cancelled: true };

      const pickedUri = result?.uri || result?.assets?.[0]?.uri;
      if (!pickedUri) {
        setLastError({
          title: "Take photo failed",
          message: "No image returned from camera.",
        });
        return { ok: false, error: new Error("no_uri_returned") };
      }

      setSelectedItemId(null);
      return await handleLocalPick(pickedUri);
    } catch (err) {
      setLastError({
        title: "Error",
        message: err?.message || "Could not take photo",
      });
      return { ok: false, error: err };
    }
  }, [handleLocalPick]);

  return {
    loadingItemId,
    selectedItemId,
    lastError,
    isUploading,
    onSelectAvatar,
    setSelectedItemId,
    clearError,
    onPickFromAlbum,
    onTakePhoto,
  };
}
