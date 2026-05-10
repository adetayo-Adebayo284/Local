import { createSlice } from "@reduxjs/toolkit";

const airtimeSlice = createSlice({
  name: "airtime",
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
  },
  reducers: {
    setAirtimeDetails: (state, action) => {
      state.phone = action.payload.phone;
      state.amount = action.payload.amount;
      state.provider = action.payload.provider;
      state.icon = action.payload.icon;
      state.springcash = action.payload.springcash;
      state.transactionNo = action.payload.transactionNo || null;
      state.date = action.payload.date || null;
      state.status = action.payload.status ?? null;
      state.paymentMethod = action.payload.paymentMethod || null; // Add paymentMethod
      state.transactionType = action.payload.transactionType || null; // Add transactionType
      state.usedSpring = action.payload.usedSpring ?? null; 
      state.paidFromWallet = action.payload.paidFromWallet ?? null;
    },
    clearAirtime: (state) => {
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
    },
  },
});

export const { setAirtimeDetails, clearAirtime } = airtimeSlice.actions;
export default airtimeSlice.reducer;
