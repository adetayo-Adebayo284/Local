import { createSlice } from "@reduxjs/toolkit";

import { databases, Query } from "../../lib/appwrite";

import { APPWRITE_DATABASE_ID, APPWRITE_WALLETS_COLLECTION_ID } from "@env";

// convert Naira (decimal) -> Kobo (integer)
const toKobo = (v) => {
  const n = Number(v) || 0;
  return Math.round(n * 100);
};

// convert Kobo (integer) -> Naira (decimal)
const fromKobo = (k) => {
  return (Number(k) || 0) / 100;
};

// utils for money units
export const safeFloat = (v, fallback = 0) => {
  const cleaned = String(v ?? "")
    .replace(/,/g, "")
    .replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
};
export const safeInt = safeFloat;

//  prevent negatives (uses safeFloat / alias safeInt)
const nonNegative = (n) => {
  const val = safeInt(n, 0);
  return val < 0 ? 0 : val;
};

// Accounts we support
export const ACCOUNT = {
  WALLET: "walletBalance",
  REFERRAL: "referralBalance",
  SPRINGCASH: "springCash", // aka cashback
};
const ACCOUNT_KEYS = Object.values(ACCOUNT);

const initialState = {
  // balances (kept in memory + synced to Appwrite)
  walletBalance: 0, // main  balance (your initial)
  referralBalance: 0,
  springCash: 0,

  // bookkeeping
  lastTxn: null,
  loading: false,
  hasLoaded: true,
  isConnected: true,

  // Appwrite linkage
  walletDocId: null, // will store the Appwrite wallet document id
  usersDocId: null, // optional: user doc id to create new wallet docs

  // error
  error: null,
};

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    // Seed or top-up all balances at once (useful for dev/testing)
    seedWallet(state, { payload }) {
      const { wallet = 0, referral = 0, springcash = 0 } = payload || {};
      state.walletBalance = nonNegative(wallet);
      state.referralBalance = nonNegative(referral);
      state.springCash = nonNegative(springcash);
      state.lastTxn = { type: "seed", at: Date.now(), payload };
    },

    // Add funds to a single account
    credit(state, { payload }) {
      const { account, amount = 0, reason = "credit" } = payload;
      if (!ACCOUNT_KEYS.includes(account)) return;
      state[account] = nonNegative(state[account] + amount);
      state.lastTxn = {
        type: "credit",
        account,
        amount,
        reason,
        at: Date.now(),
      };
    },

    // Remove funds from a single account (clamped at 0)
    debit(state, { payload }) {
      const { account, amount = 0, reason = "debit" } = payload;
      if (!ACCOUNT_KEYS.includes(account)) return;
      state[account] = nonNegative(state[account] - amount);
      state.lastTxn = {
        type: "debit",
        account,
        amount,
        reason,
        at: Date.now(),
      };
    },

    // Move funds between accounts (e.g., referral -> wallet)
    transfer(state, { payload }) {
      const { from, to, amount = 0, reason = "transfer" } = payload;
      if (
        !ACCOUNT_KEYS.includes(from) ||
        !ACCOUNT_KEYS.includes(to) ||
        from === to
      )
        return;
      const usable = Math.min(state[from], amount);
      state[from] = nonNegative(state[from] - usable);
      state[to] = nonNegative(state[to] + usable);
      state.lastTxn = {
        type: "transfer",
        from,
        to,
        amount: usable,
        reason,
        at: Date.now(),
      };
    },

    // Optional: clear everything
    resetWallet() {
      return { ...initialState };
    },

    // Status flags
    setLoading(state, { payload }) {
      state.loading = payload;
    },
    setHasLoaded(state, { payload }) {
      state.hasLoaded = payload;
    },
    setIsConnected(state, { payload }) {
      state.isConnected = payload;
    },

    // Appwrite-specific setters
    setWalletDocId(state, { payload }) {
      state.walletDocId = payload;
    },
    setUsersDocId(state, { payload }) {
      state.usersDocId = payload;
    },

    // Error handling
    setError(state, { payload }) {
      state.error = payload ?? null;
    },
  },
});

// -------- Selectors --------
export const selectWallet = (s) => s.wallet;
export const selectWalletBalance = (s) => s.wallet.walletBalance;
export const selectReferralBalance = (s) => s.wallet.referralBalance;
export const selectSpringCash = (s) => s.wallet.springCash;
export const selectSpendableIfUsingSpring = (s) =>
  s.wallet.walletBalance + s.wallet.springCash;

export const selectWalletDocId = (s) => s.wallet.walletDocId;
export const selectUserDocId = (s) => s.wallet.usersDocId;

// Export actions
export const {
  seedWallet,
  credit,
  debit,
  transfer,
  resetWallet,
  setLoading,
  setHasLoaded,
  setIsConnected,
  setWalletDocId,
  setUsersDocId,
  setError,
} = walletSlice.actions;

export default walletSlice.reducer;

// Combined total (Wallet + Referral)
export const selectTotalBalance = (s) =>
  s.wallet.walletBalance + s.wallet.referralBalance;

/* -----------------------
   Appwrite sync thunks
   -----------------------
*/

export const initWallet = (usersDocId) => async (dispatch) => {
  if (!usersDocId) return;
  dispatch(setLoading(true));
  dispatch(setError(null));

  try {
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_WALLETS_COLLECTION_ID,
      [Query.equal("userId", usersDocId)]
    );

    let doc = res?.documents?.[0];

    if (!doc) {
      const payload = {
        userId: usersDocId,
        mainBalance: toKobo(initialState.walletBalance),
        referralBalance: toKobo(initialState.referralBalance),
        springCash: toKobo(initialState.springCash),
      };
      doc = await databases.createDocument(
        APPWRITE_DATABASE_ID,
        APPWRITE_WALLETS_COLLECTION_ID,
        "unique()",
        payload
      );
    }

    const cleanDoc = {
      id: doc.$id,
      mainBalance: fromKobo(doc.mainBalance),
      referralBalance: fromKobo(doc.referralBalance),
      springCash: fromKobo(doc.springCash),
    };

    dispatch(setWalletDocId(cleanDoc.id));
    dispatch(setUsersDocId(usersDocId));
    dispatch(
      seedWallet({
        wallet: cleanDoc.mainBalance,
        referral: cleanDoc.referralBalance,
        springcash: cleanDoc.springCash,
      })
    );

    dispatch(setError(null));
  } catch (err) {
    dispatch(setError(err?.message || "Failed to load wallet"));
  } finally {
    dispatch(setLoading(false));
    dispatch(setHasLoaded(true));
  }
};

/**
 * Helper: push current local wallet state to Appwrite.
 * If walletDocId is missing, this will throw (so ensure initWallet ran).
 */
const syncWalletToAppwrite = async (walletState) => {
  if (!walletState.walletDocId) {
    throw new Error("Missing walletDocId — call initWallet(userId) first");
  }

  const payload = {
    mainBalance: toKobo(walletState.walletBalance),
    referralBalance: toKobo(walletState.referralBalance),
    springCash: toKobo(walletState.springCash),
  };

  // helpful debug while testing
  // console.log("Sync payload:", payload);

  return databases.updateDocument(
    APPWRITE_DATABASE_ID,
    APPWRITE_WALLETS_COLLECTION_ID,
    walletState.walletDocId,
    payload
  );
};

export const creditAndSync =
  ({ account, amount = 0, reason = "credit" }) =>
  async (dispatch, getState) => {
    if (!ACCOUNT_KEYS.includes(account)) return;
    // optimistic
    dispatch(credit({ account, amount, reason }));

    try {
      const { wallet } = getState();
      await syncWalletToAppwrite(wallet);
      return { ok: true };
    } catch (err) {
      console.error("creditAndSync error:", err);
      // rollback the optimistic change
      dispatch(debit({ account, amount, reason: `rollback_credit:${reason}` }));
      return { ok: false, error: err };
    }
  };

export const debitAndSync =
  ({ account, amount = 0, reason = "debit" }) =>
  async (dispatch, getState) => {
    if (!ACCOUNT_KEYS.includes(account))
      return { ok: false, error: "invalid_account" };

    const current = getState().wallet[account] || 0;
    if (amount > current) return { ok: false, error: "Insufficient funds" };

    // optimistic
    dispatch(debit({ account, amount, reason }));

    try {
      const { wallet } = getState();
      await syncWalletToAppwrite(wallet);
      return { ok: true };
    } catch (err) {
      console.error("debitAndSync error:", err);
      // rollback
      dispatch(credit({ account, amount, reason: `rollback_debit:${reason}` }));
      return { ok: false, error: err };
    }
  };
