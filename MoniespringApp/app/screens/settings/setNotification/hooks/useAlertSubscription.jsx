import { useState, useRef, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { databases } from "../../../../lib/appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";

const MIN_LOADER_MS = 400;

export default function useAlertSubscription(fieldKey, userDocId) {

  const navigation = useNavigation();
  const [value, setValue] = useState(false);
  const pendingRef = useRef(false);
  const timeoutRef = useRef(null);

  const showLoader = (dbg = true) => navigation.navigate("LoaderScrn", { dbg });
  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) navigation.goBack();
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const toggleSubscription = async (nextValue) => {
    if (!userDocId || !APPWRITE_DATABASE_ID || !APPWRITE_USERS_COLLECTION_ID) {
      console.error("useAlertSubscription: missing required IDs", {
        DB_ID: APPWRITE_DATABASE_ID,
        COLLECTION_ID: APPWRITE_USERS_COLLECTION_ID,
        userDocId,
      });
      Toast.show({
        type: "customToast",
        text1: "Unable to update setting (missing user data).",
      });
      return false;
    }

    if (pendingRef.current) return false;
    pendingRef.current = true;
    showLoader(true);

    const start = Date.now();
    try {
      await databases.updateDocument(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        userDocId, // ← use the passed one
        { [fieldKey]: nextValue }
      );

      const elapsed = Date.now() - start;
      const remain = Math.max(0, MIN_LOADER_MS - elapsed);
      if (remain > 0) await new Promise((res) => setTimeout(res, remain));

      setValue(Boolean(nextValue));
      return true;
    } catch (err) {
      console.error("Update failed:", err);
      Toast.show({
        type: "customToast",
        text1: "Failed to update setting. Try again.",
      });
      return false;
    } finally {
      hideLoader();
      pendingRef.current = false;
    }
  };

  return { value, toggleSubscription };
}
