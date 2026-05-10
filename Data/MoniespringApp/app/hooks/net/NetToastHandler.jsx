import React, { useContext, useEffect, useState, useRef } from "react";
import { View } from "react-native";
import { NetworkContext } from "../../context/network/NetworkProvider";
import NetErr from "../../modules/net/NetErr";
import ToastMessage from "../../components/toast/ToastMessage";
import ThemedCard from "../../components/themedui/ThemedCard";

/**
 * mode: "full" or "toast"
 */

const NetToastHandler = ({ mode = "full", children }) => {
  const { isConnected } = useContext(NetworkContext);
  const hasShownToastRef = useRef(false);

  useEffect(() => {
    if (mode === "toast" && !isConnected && !hasShownToastRef.current) {
      // Delay slightly to avoid triggering immediately
      const delay = setTimeout(() => {
        Toast.show({
          type: "customToast",
          text1: "Network error. Please check your connection and try again.",
          props: { showIcon: false },
        });
        hasShownToastRef.current = true;
      }, 1500);

      return () => clearTimeout(delay);
    }

    // Reset when connection is restored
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

  return <View style={{ flex: 1 }}>{children}</View>;
};

export default NetToastHandler;
