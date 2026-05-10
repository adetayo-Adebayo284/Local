import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useUserState } from "./userState";

import {
  getCurrentUser as _getCurrentUser,
  updateUserProfile as _updateUserProfile,
  fetchCurrentUserData as _fetchCurrentUserData,
  fetchUserReferralCode as _fetchUserReferralCode,
  updateUserNickname as _updateUserNickname,
  recomputeAndPersistUserTier,
  resolveUsersDocId,
} from "./userProfile";

import { completeSignup as _completeSignup } from "./userSignup";
import {
  login as _login,
  verifyUserLogin,
  logout as _logout,
} from "./userAuth";

import { verifyNIN as _verifyNIN } from "./userNin";
import { verifyBVN as _verifyBVN } from "./userBvn";
import { setUserPin as _setUserPin, verifyPhoneAndSendOtp } from "./userPin";
import { useDispatch } from "react-redux";
import { initWallet, resetWallet } from "../../../Redux/store/walletSlice";

import {
  getTierImage,
  normalizeDob,
  normalizeGender,
} from "../hooks/userHelpers";

import { referralSummaryByUserId } from "../../../screens/home/homeservice/referEarn/services/referralSummaryService";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const {
    user,
    setUser,
    loading,
    setLoading,
    avatar,
    setAvatar,
    signupData,
    setSignupData,
    userProfile,
    setUserProfile,
    ninProfile,
    setNinProfile,
    bvnProfile,
    setBvnProfile,
    resetAll,
  } = useUserState();

  const [ready, setReady] = useState(false);

  const dispatch = useDispatch();

  useEffect(() => {
    if (user) {
      // prefer your stored users doc id if you have one, otherwise user.$id
      const usersDocId = user.usersDocId || user.$id;
      if (usersDocId) dispatch(initWallet(usersDocId));
    }
  }, [user?.$id, user?.usersDocId, dispatch]);

  const isLoggedIn = useMemo(() => {
    if (!user) return false;

    const ninOk = !!(
      ninProfile?.first_name && String(ninProfile.first_name).trim()
    );
    const bvnOk = !!(
      bvnProfile?.first_name && String(bvnProfile.first_name).trim()
    );

    return ninOk || bvnOk;
  }, [user, ninProfile?.first_name, bvnProfile?.first_name]);

  const getCurrentUser = async () => {
    try {
      const res = await _getCurrentUser(
        setUser,
        setUserProfile,
        setNinProfile,
        setBvnProfile,
        setAvatar,
        setLoading
      );
      return res;
    } catch (e) {
      console.warn("getCurrentUser wrapper error (non-fatal):", e);
      throw e;
    } finally {
      setReady(true);
    }
  };

  const refreshUser = async (silent = false) => {
    if (!user?.$id) return;

    if (!silent) setLoading(true);

    try {
      // fetch server data without mutating context directly
      const result = await _fetchCurrentUserData();

      if (!result || !result.profile) {
        console.warn("refreshUser: no profile returned from server fetch");
        return;
      }

      const { profile, ninDoc, bvnDoc, avatar: fetchedAvatar } = result;

      // --- fetch referral summary (non-fatal) ---
      let referralSummary = null;
      try {
        const usersDocId = profile.usersDocId || profile.$id;
        if (usersDocId) {
          referralSummary = await referralSummaryByUserId(usersDocId);
        }
      } catch (err) {
        console.warn(
          "[UserContext] failed to fetch referral summary (non-fatal):",
          err
        );
      }

      // Merge only changed/important fields into existing user to avoid drastic replacement.
      setUser((prev) => {
        if (!prev) {
          // fallback
          return {
            ...(profile || {}),
            ...(referralSummary ? { referralSummary } : {}),
          };
        }

        const merged = {
          ...prev,
          userTier:
            typeof profile.userTier !== "undefined"
              ? profile.userTier
              : prev.userTier,
          usersDocId: profile.usersDocId ?? prev.usersDocId,
          appwriteId: profile.appwriteId ?? prev.appwriteId,
          mobile: profile.mobile ?? prev.mobile,
          phone: profile.phone ?? prev.phone,
          userNickname: profile.userNickname ?? prev.userNickname,
          ...(referralSummary ? { referralSummary } : {}),
        };
        return merged;
      });

      // update userProfile in a merge-friendly way
      setUserProfile((prev) => ({
        ...(prev || {}),
        email: profile.email ?? prev?.email,
        mobile: profile.mobile ?? prev?.mobile,
        address: profile.address ?? prev?.address,
        state: profile.state ?? prev?.state,
        lga: profile.lga ?? prev?.lga,
        city: profile.city ?? prev?.city,
      }));

      // update nin/bvn profiles only if we got docs
      if (ninDoc) {
        setNinProfile({
          nin: ninDoc.nin || null,
          first_name: ninDoc.first_name || null,
          middle_name: ninDoc.middle_name || null,
          surname: ninDoc.surname || null,
          gender: normalizeGender(ninDoc.gender) || null,
          dob: normalizeDob(ninDoc.dob || "") || null,
          phone: ninDoc.phone || null,
          userId: ninDoc.$id,
        });
      }

      if (bvnDoc) {
        setBvnProfile({
          bvn: bvnDoc.bvn || null,
          first_name: bvnDoc.first_name || null,
          middle_name: bvnDoc.middle_name || null,
          surname: bvnDoc.surname || null,
          gender: normalizeGender(bvnDoc.gender) || null,
          dob: normalizeDob(bvnDoc.dob || "") || null,
          phone: bvnDoc.phone || null,
          userId: bvnDoc.$id,
        });
      }

      // avatar: only set if we determined one server-side
      if (fetchedAvatar) setAvatar(fetchedAvatar);
    } catch (err) {
      console.error("refreshUser error:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const updateUserProfile = async (newData) =>
    _updateUserProfile(user, newData, setUserProfile);

  // const completeSignup = async (passcode) =>
  //   _completeSignup(
  //     passcode,
  //     signupData,
  //     ninProfile,
  //     bvnProfile,
  //     userProfile,
  //     setAvatar,
  //     setUser,
  //     getCurrentUser,
  //     (pin, type, userDocIdOverride) =>
  //       _setUserPin(pin, type, userDocIdOverride, setUser)
  //   );

  /**
   * completeSignup wrapper
   * - By default delegates to _completeSignup and allows the helper to call getCurrentUser
   * - If you pass { deferRefresh: true } it prevents _completeSignup from calling getCurrentUser
   *   (useful when you want to show SignComplete first and call refreshUser yourself).
   */
  const completeSignup = async (passcode, options = {}) => {
    const { deferRefresh = false } = options || {};

    // If consumer wants to defer refresh, give _completeSignup a noop function
    // so recompute / post-create steps won't trigger a context refresh.
    const safeGetCurrentUserFn = deferRefresh
      ? async () => {
          // explicit no-op placeholder. returns resolved promise for callers expecting a promise.
          return Promise.resolve();
        }
      : getCurrentUser;

    return _completeSignup(
      passcode,
      signupData,
      ninProfile,
      bvnProfile,
      userProfile,
      setAvatar,
      setUser,
      safeGetCurrentUserFn,
      (pin, type, userDocIdOverride) =>
        _setUserPin(pin, type, userDocIdOverride, setUser)
    );
  };

  // const login = async (identifier, passcodeHash, _delaySetUser = false) =>
  //   _login(identifier, passcodeHash, getCurrentUser);

  // Forward deferUserRefresh + forceNewSession to the underlying _login
  const login = async (
    identifier,
    passcodeHash,
    deferUserRefresh = false,
    forceNewSession = false
  ) => {
    return _login(
      identifier,
      passcodeHash,
      getCurrentUser,
      deferUserRefresh,
      forceNewSession
    );
  };

  const logout = async () => {
    try {
      await _logout(
        setUser,
        setNinProfile,
        setBvnProfile,
        setAvatar,
        setUserProfile,
        {
          resetAllLocal: resetAll,
          resetWalletRedux: () => dispatch(resetWallet()),
        }
      );

      setTimeout(async () => {
        try {
          await refreshUser(true);
        } catch (err) {}
      }, 140);
    } catch (err) {
      console.error("[UserContext] Logout wrapper failed:", err);
    }
  };

  // Safe silent refresh helper (place once inside UserProvider, above the verify functions)
  const safeSilentRefresh = async () => {
    if (!user) {
      console.log("[UserContext] safeSilentRefresh: no user, skipping refresh");
      return;
    }
    try {
      console.log("[UserContext] safeSilentRefresh: starting");
      await refreshUser(true); // silent, merge-friendly
      console.log("[UserContext] safeSilentRefresh: success");
    } catch (err) {
      console.warn("[UserContext] safeSilentRefresh failed (non-fatal):", err);
      // DO NOT rethrow — we must avoid clearing UI/state from background errors
    }
  };

  const verifyNIN = async (nin, options = {}) => {
    // ONLY allow profile mutation during REAL logged-in upgrade
    // Recovery & normal signup MUST NOT touch the context
    const shouldSetProfile = !!options?.setNinProfileExplicit;

    const res = await _verifyNIN(nin, {
      ...options,
      ...(shouldSetProfile ? { setNinProfile } : {}),
    });

    console.log("[DEBUG] verifyNIN result =>", res);

    // Only trigger tier recompute + refresh during actual upgrade
    const isRealUpgradeFlow =
      res?.success &&
      !options?.mode === "recovery" && // not recovery
      !options?.duringSignup && // not normal signup
      options?.setNinProfileExplicit; // THIS is the only thing that allows refresh

    if (isRealUpgradeFlow) {
      await performTierRecomputeAndSilentRefresh(res, options);
    }

    return res;
  };

  const verifyBVN = async (bvn, options = {}) => {
    const shouldSetProfile = !!options?.setBvnProfileExplicit;

    const res = await _verifyBVN(bvn, {
      ...options,
      ...(shouldSetProfile ? { setBvnProfile } : {}),
    });

    console.log("[DEBUG] verifyBVN result =>", res);

    const isRealUpgradeFlow =
      res?.success &&
      options?.mode !== "recovery" &&
      !options?.duringSignup &&
      options?.setBvnProfileExplicit;

    if (isRealUpgradeFlow) {
      await performTierRecomputeAndSilentRefresh(res, options);
    }

    return res;
  };

  // Extracted shared logic to avoid duplication
  const performTierRecomputeAndSilentRefresh = async (res, options) => {
    try {
      const possibleUserDocId =
        res.profile?.userId ||
        options?.userId ||
        (user && (user.usersDocId || user.$id)) ||
        null;

      if (!possibleUserDocId) {
        await safeSilentRefresh();
        return;
      }

      const resolved = await resolveUsersDocId(possibleUserDocId);
      if (!resolved) {
        console.warn(
          "verifyID: could not resolve users doc id, falling back to silent refresh"
        );
        await safeSilentRefresh();
        return;
      }

      try {
        await recomputeAndPersistUserTier(resolved, safeSilentRefresh);
        console.log(
          "[verifyID] tier recomputed and context refreshed for",
          resolved
        );
      } catch (err) {
        console.warn(
          "[verifyID] recomputeAndPersistUserTier failed, doing silent refresh anyway:",
          err
        );
        await safeSilentRefresh();
      }
    } catch (e) {
      console.warn("[verifyID] unexpected error in tier refresh flow:", e);
      // Always safe to do a silent refresh as last resort
      await safeSilentRefresh();
    }
  };
  const setUserPin = async (pin, type, userDocIdOverride = null) =>
    _setUserPin(
      pin,
      type,
      userDocIdOverride || (user ? user.usersDocId || user.$id : null),
      setUser
    );

  const updateUserNickname = async (
    newNickname,
    { refresh = false, delayLocalUpdate = false, applyLocally = true } = {}
  ) => {
    if (!user) throw new Error("Not authenticated");

    // keep a copy for rollback
    const prev = user;

    try {
      // apply locally only when requested (optimistic UI)
      if (applyLocally && !delayLocalUpdate) {
        setUser((p) => ({ ...(p || {}), userNickname: newNickname }));
      }

      // persist to DB (API function)
      await _updateUserNickname(user, newNickname);

      // if delaying local apply, do it now
      if (applyLocally && delayLocalUpdate) {
        await new Promise((r) => setTimeout(r, 800));
        setUser((p) => ({ ...(p || {}), userNickname: newNickname }));
      }

      // Optionally run a silent refresh if caller set refresh === true
      if (refresh) {
        try {
          await refreshUser(true);
        } catch (e) {
          // swallow refresh errors to avoid UI restarts
          console.warn("updateUserNickname: silent refresh failed", e);
        }
      }

      return { ok: true };
    } catch (err) {
      // rollback optimistic update if applied
      try {
        if (applyLocally) setUser(prev);
      } catch (e) {
        console.warn("Failed to rollback user after nickname update error", e);
      }

      console.error("updateUserNickname wrapper error:", err);
      return { ok: false, error: err };
    }
  };

  const memoizedTier = useMemo(
    () => Number(user?.userTier ?? 0),
    [user?.userTier]
  );

  const tierLabel = useMemo(() => {
    const t = memoizedTier;
    return t === 0
      ? "Unverified"
      : t === 1
      ? "Tier 1"
      : t === 2
      ? "Tier 2"
      : t === 3
      ? "Tier 3"
      : `Tier ${t}`;
  }, [memoizedTier]);

  const tierImage = useMemo(() => getTierImage(memoizedTier), [memoizedTier]);

  const tierImageAlt = useMemo(() => {
    try {
      return getTierImage(memoizedTier, "alt");
    } catch (e) {
      // safe fallback — if alt mapping missing, keep default
      console.warn("[UserProvider] getTierImage alt failed, falling back:", e);
      return getTierImage(memoizedTier);
    }
  }, [memoizedTier]);
  const fetchUserReferralCode = async () => {
    try {
      const code = await _fetchUserReferralCode();
      return code;
    } catch (err) {
      /*    console.error("[UserContext] fetchUserReferralCode failed:", err); */
      return null;
    }
  };

  // Run restore on mount
  useEffect(() => {
    getCurrentUser();
  }, []);

  return (
    <UserContext.Provider
      value={{
        // state
        user,
        setUser,
        userProfile,
        setUserProfile,
        ninProfile,
        setNinProfile,
        bvnProfile,
        setBvnProfile,
        avatar,
        setAvatar,
        signupData,
        setSignupData,
        loading,
        isLoggedIn,
        ready,
        fetchUserReferralCode,
        tier: memoizedTier,
        tierLabel,
        tierImage,
        tierImageAlt,

        // actions
        getCurrentUser,
        refreshUser,
        updateUserProfile,
        updateUserNickname,
        completeSignup,
        logout,
        login,
        verifyUserLogin,
        verifyNIN,
        verifyBVN,
        setUserPin,
        verifyPhoneAndSendOtp,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
};
