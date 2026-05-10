import React, { useContext, useEffect, useState, useRef } from "react";
import { View } from "react-native";
import { NetworkContext } from "../../context/network/NetworkProvider";
import NetErr from "../../modules/net/NetErr";
import ToastMessage from "../../components/ToastMessage";
import ThemedCard from "../../components/themedui/ThemedCard";

/**
 * mode: "full" or "toast"
 */
const NetToastHandler = ({ mode = "full", children }) => {
  const { isConnected } = useContext(NetworkContext);
  const [showToast, setShowToast] = useState(false);
  const hasShownToastRef = useRef(false);

  useEffect(() => {
    if (mode === "toast" && !isConnected && !hasShownToastRef.current) {
      const delay = setTimeout(() => {
        setShowToast(true);
        hasShownToastRef.current = true;

        const hideTimer = setTimeout(() => setShowToast(false), 2000);
        return () => clearTimeout(hideTimer);
      }, 1500);

      return () => clearTimeout(delay);
    }

    // If network restores, allow toast to show again in future mounts
    if (isConnected) {
      hasShownToastRef.current = false;
    }
  }, [isConnected]);

  if (mode === "full" && !isConnected) {
    return (
      <ThemedCard style={{ padding: 20, borderRadius: 15 }}>
        <NetErr />
      </ThemedCard>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {children}
      {mode === "toast" && (
        <ToastMessage
          visible={showToast}
          message="Network error. Please check your network connection and try again."
        />
      )}
    </View>
  );
};

export default NetToastHandler;
