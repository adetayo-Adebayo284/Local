import { createSlice } from "@reduxjs/toolkit";

const mobileDataSlice = createSlice({
  name: "mobileData",
  initialState: {
    phone: "",
    amount: "",
    provider: null,
    icon: null,
    springcash: null,
    transactionNo: null,
    date: null,
    status: null,
    paymentMethod: null,
    transactionType: null,
    usedSpring: null,
    paidFromWallet: null,

    // Mobile-data-specific fields
    plan: null, // e.g. "10GB Daily Plan"
    volume: null, // e.g., "500"
    size: null, // e.g., "MB", "GB"
    validity: null, // e.g., "7 Days" or "30 Days"
    title: null, // Display title (optional)
    description: null, // Plan description
    label: null, // Extra bonus label like "+YouTube"
    labelIcon: null, // Whether label has an icon (boolean)
    providerBonus: null, // optional: provider promo (keeps providers promo separate from springcash)
    category: null,
  },
  reducers: {
    setMobileDataDetails: (state, action) => {
      state.phone = action.payload.phone;
      state.amount = action.payload.amount;
      state.provider = action.payload.provider;
      state.icon = action.payload.icon;
      state.springcash = action.payload.springcash;
      state.transactionNo = action.payload.transactionNo || null;
      state.date = action.payload.date || null;
      state.status = action.payload.status ?? null;
      // default transactionType to "mobile_data" if not provided
      state.paymentMethod = action.payload.paymentMethod || null;
      state.transactionType = action.payload.transactionType ?? "mobile_data";
      state.usedSpring = action.payload.usedSpring ?? null;
      state.paidFromWallet = action.payload.paidFromWallet ?? null;

      // mobile-data-specific
      state.plan = action.payload.plan ?? null;
      state.volume = action.payload.volume ?? null;
      state.size = action.payload.size ?? null;
      state.validity =
        action.payload.validity ??
        action.payload.day ??
        action.payload.duration ??
        null;
      state.title = action.payload.title ?? null;
      state.description = action.payload.description ?? null;
      state.label = action.payload.label ?? null;
      // ensure boolean
      state.labelIcon =
        action.payload.labelIcon === true || action.payload.labelIcon === "true"
          ? true
          : false;
      state.providerBonus = action.payload.providerBonus ?? null;
      state.category = action.payload.category ?? null;
    },
    clearMobileData: (state) => {
      state.phone = "";
      state.amount = "";
      state.provider = null;
      state.icon = null;
      state.springcash = null;
      state.transactionNo = null;
      state.date = null;
      state.status = null;
      state.paymentMethod = null;
      state.transactionType = null;
      state.usedSpring = null;
      state.paidFromWallet = null;

      // mobile-data-specific reset
      state.plan = null;
      state.volume = null;
      state.size = null;
      state.validity = null;
      state.title = null;
      state.description = null;
      state.label = null;
      state.labelIcon = null;
      state.providerBonus = null;
      state.category = null;
    },
  },
});

export const { setMobileDataDetails, clearMobileData } =
  mobileDataSlice.actions;
export default mobileDataSlice.reducer;
