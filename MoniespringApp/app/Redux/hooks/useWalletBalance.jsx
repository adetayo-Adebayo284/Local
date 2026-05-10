import { useSelector, useDispatch } from "react-redux";
import { useContext, useEffect } from "react";
import {
  selectWallet,
  setLoading,
  setHasLoaded,
  initWallet,
} from "../store/walletSlice";
import { useUser } from "../../context/user/usercontext/UserContext";
import { NetworkContext } from "../../context/network/NetworkProvider";
/**
 * useWalletBalance (redux-backed)
 * - exposes loading/hasLoaded/isConnected, balances, wallet error, and refreshBalance()
 */
export const useWalletBalance = () => {
  const wallet = useSelector(selectWallet);
  const dispatch = useDispatch();
  const { user } = useUser();
  const { isConnected } = useContext(NetworkContext);

  // Re-fetch wallet on user change automatically (keeps UX consistent)
  useEffect(() => {
    const usersDocId = user?.usersDocId || user?.$id;
    if (usersDocId) {
      dispatch(setLoading(true));
      dispatch(initWallet(usersDocId)).finally(() => {
        dispatch(setLoading(false));
        dispatch(setHasLoaded(true));
      });
    }
  }, [user, dispatch]);

  const refreshBalance = async () => {
    try {
      if (!user) return;
      dispatch(setLoading(true));
      const usersDocId = user.usersDocId || user.$id;
      await dispatch(initWallet(usersDocId));
      dispatch(setHasLoaded(true));
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    loading: wallet.loading,
    hasLoaded: wallet.hasLoaded,
    isConnected, // from NetworkContext (immediate)
    mainBalance: wallet.walletBalance,
    referralBalance: wallet.referralBalance,
    springCash: wallet.springCash,
    walletError: wallet.error, // Appwrite/wallet error (set by initWallet on failure)
    refreshBalance,
  };
};

export default useWalletBalance;
