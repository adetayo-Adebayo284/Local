// src/hooks/usePreloadedAvatars.js
import { useEffect, useState, useCallback } from "react";
import { Image } from "react-native";
import { AvatarFileViewUrl } from "../service/AvatarFileUrl";
/**
 * usePreloadedAvatars(fileIds: string[])
 * - builds view URLs
 * - prefetches images (Image.prefetch) to warm cache
 * - returns list of { id, uri, ready } where ready = true if prefetch succeeded
 */
export default function usePreloadedAvatars(fileIds = []) {
  const [avatars, setAvatars] = useState([]);
  const [loading, setLoading] = useState(Boolean(fileIds && fileIds.length));
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!fileIds || fileIds.length === 0) {
      setAvatars([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // map fileIds -> URIs
      const items = fileIds.map((fid, i) => ({
        id: String(i + 1),
        fileId: fid,
        uri: AvatarFileViewUrl(fid),
      }));

      // Prefetch them (Image.prefetch returns a Promise that resolves true/false)
      const prefetchPromises = items.map((it) =>
        // Image.prefetch works on Expo and RN; returns a Promise<boolean>
        Image.prefetch(it.uri)
          .then((ok) => ({ ...it, ready: Boolean(ok) }))
          .catch(() => ({ ...it, ready: false }))
      );

      const results = await Promise.all(prefetchPromises);

      // set avatars with ready flags
      setAvatars(results);
      setLoading(false);
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  }, [fileIds]);

  useEffect(() => {
    load();
  }, [load]);

  return { avatars, loading, error, reload: load };
}
