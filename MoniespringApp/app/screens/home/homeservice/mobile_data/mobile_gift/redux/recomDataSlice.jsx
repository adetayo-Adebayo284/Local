// src/store/slices/recomDataSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { normalizeBundle } from "../utils/recomDataUtils";

const recomDataSlice = createSlice({
  name: "recomData",
  initialState: {
    operatorName: null,
    bundles: [], // normalized bundles
    selectedBundleId: null,
    phone: "",
    provider: null,
  },
  reducers: {
    setRecomData: (state, action) => {
      const payload = action.payload || {};
      state.operatorName = payload.operatorName ?? state.operatorName;
      state.provider =
        payload.provider ??
        state.provider ??
        payload.operatorName ??
        state.provider;
      if (Array.isArray(payload.bundles)) {
        state.bundles = payload.bundles.map((b) => normalizeBundle(b));
      }
    },

    setPhone: (state, action) => {
      state.phone = action.payload ?? "";
    },

    setProvider: (state, action) => {
      state.provider = action.payload ?? null;
    },

    setSelectedBundle: (state, action) => {
      const payload = action.payload;
      if (!payload) {
        state.selectedBundleId = null;
        return;
      }
      if (typeof payload === "string" || typeof payload === "number") {
        state.selectedBundleId = String(payload);
        return;
      }
      const candidateId = payload.id ?? payload._id ?? null;
      if (candidateId == null) {
        const nb = normalizeBundle(payload);
        state.bundles.push(nb);
        state.selectedBundleId = nb.id ? String(nb.id) : null;
      } else {
        const found = state.bundles.find(
          (b) => String(b.id) === String(candidateId)
        );
        if (!found) {
          const nb = normalizeBundle(payload);
          state.bundles.push(nb);
          state.selectedBundleId = String(nb.id);
        } else {
          state.selectedBundleId = String(found.id);
        }
      }
    },

    clearRecomData: (state) => {
      state.operatorName = null;
      state.bundles = [];
      state.selectedBundleId = null;
      state.phone = "";
      state.provider = null;
    },

    adjustBundleStock: (state, action) => {
      const { id, delta } = action.payload || {};
      if (id == null || typeof delta !== "number") return;
      const idx = state.bundles.findIndex((b) => String(b.id) === String(id));
      if (idx === -1) return;
      const b = state.bundles[idx];
      const newStock = (b.stock ?? 0) + delta;
      state.bundles[idx] = {
        ...b,
        stock: Math.max(0, Math.floor(newStock)),
        stockLabel:
          newStock <= 0
            ? "Out of stock"
            : `${Math.max(0, Math.floor(newStock))} Stocks left`,
      };
      if (
        state.selectedBundleId &&
        String(state.selectedBundleId) === String(id)
      ) {
        // optionally update selected bundle view if you read it directly from bundles
      }
    },

    updateBundle: (state, action) => {
      const { id, patch } = action.payload || {};
      if (!id || !patch) return;
      const idx = state.bundles.findIndex((b) => String(b.id) === String(id));
      if (idx === -1) return;
      const mergedRaw = { ...state.bundles[idx]._raw, ...patch };
      const normalized = normalizeBundle(mergedRaw);
      state.bundles[idx] = {
        ...state.bundles[idx],
        ...normalized,
        _raw: mergedRaw,
      };
    },
  },
});

export const {
  setRecomData,
  setPhone,
  setProvider,
  setSelectedBundle,
  clearRecomData,
  adjustBundleStock,
  updateBundle,
} = recomDataSlice.actions;

export default recomDataSlice.reducer;
