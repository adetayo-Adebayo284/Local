// hooks/useWalletBalance.js
import { useState, useEffect, useRef, useCallback, useContext } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { FetchUserWallet } from "../../../utils/wallet/FetchUserWallet";
import { useUser } from "../../../context/user/usercontext/UserContext";
import { NetworkContext } from "../../../context/network/NetworkProvider";
export const useWalletBalance = () => {
  const { isConnected } = useContext(NetworkContext);
  const { user } = useUser();

  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [mainBalance, setMainBalance] = useState(null);
  const [referralBalance, setReferralBalance] = useState(null);

  const appState = useRef(AppState.currentState);
  const lastUnfocused = useRef(null);

  // Load wallet
  const loadWallet = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setHasLoaded(false);
    setMainBalance(null); // clear cached value

    try {
      const wallet = await FetchUserWallet(user.appwriteId);
      if (wallet) {
        setMainBalance(wallet.mainBalance / 100);
        setReferralBalance(wallet.referralBalance / 100);
      }
    } catch (err) {
      console.error(" Error fetching wallet:", err);
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  }, [user]);

  //  Refresh on user change
  useEffect(() => {
    loadWallet();
  }, [user, loadWallet]);

  //  Refresh on network reconnect
  useEffect(() => {
    if (isConnected) {
      loadWallet();
    }
  }, [isConnected, loadWallet]);

  //  Refresh when app resumes
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        loadWallet();
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, [loadWallet]);

  //  Refresh when screen regains focus after 10s
  useFocusEffect(
    useCallback(() => {
      if (
        lastUnfocused.current &&
        Date.now() - lastUnfocused.current >= 10000
      ) {
        loadWallet();
      }
      return () => {
        lastUnfocused.current = Date.now();
      };
    }, [loadWallet])
  );

  return {
    loading,
    hasLoaded,
    mainBalance,
    referralBalance,
    refreshBalance: loadWallet,
    isConnected,
  };
};
