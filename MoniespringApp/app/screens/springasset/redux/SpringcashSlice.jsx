// // springcashSlice.js
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// import { creditAndSync, ACCOUNT } from "../../../Redux/store/walletSlice.jsx";
// import { saveSpringcashTransaction } from "../service/springcashService.jsx";

// import {
//   buildHistoryItem,
//   generateTransactionDate,
//   generateTransactionNo,
// } from "../../transactions/utils/TransactionHistoryUtils.jsx";

// export const creditSpringcashDelayed = createAsyncThunk(
//   "springcash/creditDelayed",
//   async (
//     {
//       amount,
//       transactionNo,
//       usersDocId,
//       originService = "unknown",
//       originTransactionNo,
//       delay = 2000,
//     },
//     { dispatch, getState }
//   ) => {
//     if (!amount || amount <= 0) return { ok: false };

//     const state = getState();
//     const historyArr = state.transaction?.transactionHistory || [];

//     // === Robust existence check that only treats an existing SPRINGCASH record as a duplicate ===
//     const exists = historyArr.some((t) => {
//       // helpers for robust checks (handle older shapes)
//       const tTop = t.transactionNo;
//       const tMeta =
//         typeof t.meta === "string"
//           ? (() => {
//               try {
//                 return JSON.parse(t.meta);
//               } catch {
//                 return t.meta;
//               }
//             })()
//           : t.meta || {};
//       const tMetaTx = tMeta?.transactionNo;
//       const tMetaOrigin = tMeta?.originTransactionNo;
//       const tType = t.transactionType || t.serviceKey || t.label || "";

//       const isSpringcashRecord =
//         String(tType).toLowerCase().includes("springcash") ||
//         (t.label && t.label === "springcash_reward") ||
//         (t.serviceKey && t.serviceKey === "springcash");

//       // If caller supplied an explicit springcash transactionNo to use, check only existing springcash records for that id
//       if (transactionNo) {
//         if (
//           isSpringcashRecord &&
//           (tTop === transactionNo || tMetaTx === transactionNo)
//         )
//           return true;
//       }

//       // If caller passed an originTransactionNo (airtime id), check if any existing SPRINGCASH record already references it.
//       if (originTransactionNo) {
//         if (
//           isSpringcashRecord &&
//           (tMetaOrigin === originTransactionNo ||
//             tMetaTx === originTransactionNo ||
//             tTop === originTransactionNo)
//         )
//           return true;
//       }

//       return false;
//     });

//     if (exists) {
//       return { ok: true, skipped: true };
//     }

//     if (delay && delay > 0) await new Promise((r) => setTimeout(r, delay));

//     await dispatch(
//       creditAndSync({
//         account: ACCOUNT.SPRINGCASH,
//         amount,
//         reason: `${originService}_springcash_earned`,
//       })
//     );

//     const transactionNoFinal = transactionNo || generateTransactionNo();
//     const timestamp = Date.now();
//     const date = generateTransactionDate();

//     const title =
//       originService === "daily_checkin"
//         ? "Springcash Reward (Daily Check-in)"
//         : "Springcash Reward";

//     const history = buildHistoryItem({
//       label: "springcash_reward",
//       title: "Springcash Reward",
//       amount,
//       status: "success",
//       type: "inflow",
//       icon: "springcash",
//       timestamp,
//       date,
//       serviceKey: "springcash",
//       transactionType: "springcash",
//       creditedAccount: "Springcash",
//       meta: {
//         transactionNo: transactionNoFinal,
//         originService,
//         originTransactionNo,
//       },
//       originService,
//     });

//     dispatch({ type: "transaction/addTransactionToHistory", payload: history });

//     if (usersDocId) {
//       await saveSpringcashTransaction(history, usersDocId);
//     }
//     return { ok: true, transactionNo: transactionNoFinal };
//   }
// );

// const slice = createSlice({
//   name: "springcash",
//   initialState: { loading: false },
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       .addCase(creditSpringcashDelayed.pending, (s) => {
//         s.loading = true;
//       })
//       .addCase(creditSpringcashDelayed.fulfilled, (s) => {
//         s.loading = false;
//       })
//       .addCase(creditSpringcashDelayed.rejected, (s) => {
//         s.loading = false;
//       });
//   },
// });

// export default slice.reducer;
// springcashSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import { creditAndSync, ACCOUNT } from "../../../Redux/store/walletSlice.jsx";
import { saveSpringcashTransaction } from "../service/springcashService.jsx";

import {
  buildHistoryItem,
  generateTransactionDate,
  generateTransactionNo,
} from "../../transactions/utils/TransactionHistoryUtils.jsx";

export const creditSpringcashDelayed = createAsyncThunk(
  "springcash/creditDelayed",
  async (
    {
      amount,
      transactionNo,
      usersDocId,
      originService = "unknown",
      originTransactionNo,
      delay = 2000,
    },
    { dispatch, getState }
  ) => {
    if (!amount || amount <= 0) return { ok: false };

    const state = getState();
    const historyArr = state.transaction?.transactionHistory || [];

    // === Robust existence check that only treats an existing SPRINGCASH record as a duplicate ===
    const exists = historyArr.some((t) => {
      // helpers for robust checks (handle older shapes)
      const tTop = t.transactionNo;
      const tMeta =
        typeof t.meta === "string"
          ? (() => {
              try {
                return JSON.parse(t.meta);
              } catch {
                return t.meta;
              }
            })()
          : t.meta || {};
      const tMetaTx = tMeta?.transactionNo;
      const tMetaOrigin = tMeta?.originTransactionNo;
      const tType = t.transactionType || t.serviceKey || t.label || "";

      const isSpringcashRecord =
        String(tType).toLowerCase().includes("springcash") ||
        (t.label && t.label === "springcash_reward") ||
        (t.serviceKey && t.serviceKey === "springcash");

      // If caller supplied an explicit springcash transactionNo to use, check only existing springcash records for that id
      if (transactionNo) {
        if (
          isSpringcashRecord &&
          (tTop === transactionNo || tMetaTx === transactionNo)
        )
          return true;
      }

      // If caller passed an originTransactionNo (airtime id), check if any existing SPRINGCASH record already references it.
      if (originTransactionNo) {
        if (
          isSpringcashRecord &&
          (tMetaOrigin === originTransactionNo ||
            tMetaTx === originTransactionNo ||
            tTop === originTransactionNo)
        )
          return true;
      }

      return false;
    });

    if (exists) {
      return { ok: true, skipped: true };
    }

    if (delay && delay > 0) await new Promise((r) => setTimeout(r, delay));

    await dispatch(
      creditAndSync({
        account: ACCOUNT.SPRINGCASH,
        amount,
        reason: `${originService}_springcash_earned`,
      })
    );

    const transactionNoFinal = transactionNo || generateTransactionNo();
    const timestamp = Date.now();
    const date = generateTransactionDate();

    // Use descriptive title for daily check-in (you previously created this but didn't use it)
    const title =
      originService === "daily_checkin"
        ? "Springcash Reward (Daily Check-in)"
        : "Springcash Reward";

    const history = buildHistoryItem({
      label: "springcash_reward",
      title, // <-- changed from hard-coded string to the computed title
      amount,
      status: "success",
      type: "inflow",
      icon: "springcash",
      timestamp,
      date,
      serviceKey: "springcash",
      transactionType: "springcash",
      creditedAccount: "Springcash",
      meta: {
        transactionNo: transactionNoFinal,
        originService,
        originTransactionNo,
      },
      originService,
    });

    // insert to local history immediately (optimistic)
    dispatch({ type: "transaction/addTransactionToHistory", payload: history });

    // persist to Appwrite — catch errors so we don't reject the whole thunk for save issues
    if (usersDocId) {
      try {
        await saveSpringcashTransaction(history, usersDocId);
      } catch (err) {
        console.error(
          "❌ Failed to save Springcash (from creditSpringcashDelayed):",
          err
        );
        // we still resolve as ok — the local history and wallet are already updated
      }
    }

    return { ok: true, transactionNo: transactionNoFinal };
  }
);

const slice = createSlice({
  name: "springcash",
  initialState: { loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(creditSpringcashDelayed.pending, (s) => {
        s.loading = true;
      })
      .addCase(creditSpringcashDelayed.fulfilled, (s) => {
        s.loading = false;
      })
      .addCase(creditSpringcashDelayed.rejected, (s) => {
        s.loading = false;
      });
  },
});

export default slice.reducer;
