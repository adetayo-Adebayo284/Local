import { createSlice, createSelector } from "@reduxjs/toolkit";
import { groupIntoSections as _groupIntoSections } from "../../screens/transactions/utils/TransactionHistoryUtils";

/** Helpers */
const parseTime = (val) => {
  if (val == null) return null;
  const n = Number(val);
  if (!Number.isNaN(n) && n > 0) return n;
  const parsed = new Date(val).getTime();
  return Number.isNaN(parsed) ? null : parsed;
};

const timeOf = (txn) =>
  parseTime(txn?.timestamp) ||
  parseTime(txn?.$createdAt) ||
  parseTime(txn?.date) ||
  (txn?.meta &&
    (() => {
      try {
        const meta =
          typeof txn.meta === "string" ? JSON.parse(txn.meta) : txn.meta;
        return parseTime(meta?.timestamp) || parseTime(meta?.date);
      } catch {
        return null;
      }
    })()) ||
  0;

/** Ensure every txn has timestamp (ms) and date (ISO),
 * and if transactionNo exists in meta (or meta string), promote to top-level.
 */
const ensureTimestampAndDate = (txn) => {
  const ts = timeOf(txn) || Date.now();

  // keep original meta shape; but if meta is string, try parse for transactionNo
  let meta = txn.meta;
  try {
    if (typeof meta === "string") meta = JSON.parse(meta);
  } catch {
    // leave meta as-is if parse fails
  }

  // prefer existing top-level transactionNo, otherwise promote from meta if available
  const transactionNo =
    txn.transactionNo ||
    (meta && (meta.transactionNo || meta?.transactionNo)) ||
    null;

  return {
    ...txn,
    timestamp: Number(ts),
    date: txn.date || new Date(ts).toISOString(),
    meta,
    transactionNo,
  };
};

const initialState = {
  currentTransaction: null,
  transactionHistory: [],
};

const transactionSlice = createSlice({
  name: "transaction",
  initialState,
  reducers: {
    setCurrentTransaction(state, action) {
      state.currentTransaction = action.payload;
    },
    clearCurrentTransaction(state) {
      state.currentTransaction = null;
    },

    // add a single transaction to history (prepend newest-first)
    addTransactionToHistory(state, action) {
      const item = ensureTimestampAndDate(action.payload);
      // optional: avoid exact duplicate doc ids (simple guard)
      if (
        !state.transactionHistory.find(
          (t) => t.transactionNo === item.transactionNo || t.$id === item.$id
        )
      ) {
        state.transactionHistory.unshift(item);
      } else {
        // if duplicate exists, replace it so the latest fields are used
        state.transactionHistory = state.transactionHistory.map((t) =>
          t.transactionNo === item.transactionNo || t.$id === item.$id
            ? item
            : t
        );
      }
    },

    // replace the full history (useful when fetching from Appwrite)
    setTransactionHistory(state, action) {
      const arr = Array.isArray(action.payload)
        ? action.payload.map(ensureTimestampAndDate)
        : [];
      // sort newest-first by timestamp
      arr.sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0));
      state.transactionHistory = arr;
    },

    clearHistory(state) {
      state.transactionHistory = [];
    },
  },
});

export const {
  setCurrentTransaction,
  clearCurrentTransaction,
  addTransactionToHistory,
  setTransactionHistory,
  clearHistory,
} = transactionSlice.actions;

/** Basic selectors */
export const selectCurrentTransaction = (s) =>
  s.transaction?.currentTransaction;
export const selectTransactionHistory = (s) =>
  s.transaction?.transactionHistory || [];

export const selectTransactionById = (state, transactionId) =>
  state.transaction.transactionHistory.find(
    (txn) => txn.$id === transactionId || txn.transactionNo === transactionId
  );

/**
 * Group into sections. Prefer using your existing groupIntoSections util,
 * but ensure the input is already sorted newest-first.
 */
export const selectHistorySections = createSelector(
  [selectTransactionHistory],
  (flat) => {
    const sorted = (flat || [])
      .slice()
      .sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0));
    // try to use your util if available (it should group but not re-order)
    try {
      return typeof _groupIntoSections === "function"
        ? _groupIntoSections(sorted)
        : // fallback group by "Mon YYYY"
          sorted.reduce((acc, t) => {
            const d = new Date(t.timestamp || t.date || Date.now());
            const title = `${d.toLocaleString(undefined, {
              month: "short",
            })} ${d.getFullYear()}`;
            const section = acc.find((s) => s.title === title);
            if (section) section.data.push(t);
            else acc.push({ title, data: [t] });
            return acc;
          }, []);
    } catch (err) {
      // If the util throws, fallback to inline grouping
      const out = sorted.reduce((acc, t) => {
        const d = new Date(t.timestamp || t.date || Date.now());
        const title = `${d.toLocaleString(undefined, {
          month: "short",
        })} ${d.getFullYear()}`;
        const section = acc.find((s) => s.title === title);
        if (section) section.data.push(t);
        else acc.push({ title, data: [t] });
        return acc;
      }, []);
      return out;
    }
  }
);

export default transactionSlice.reducer;
