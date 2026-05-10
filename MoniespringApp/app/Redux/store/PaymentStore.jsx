import { configureStore } from "@reduxjs/toolkit";
import {
  airtimeReducer,
  mobileDataReducer,
  walletReducer,
  springcashReducer,
  transactionReducer,
  recomDataReducer,
} from "../reducers/ReducerExport.jsx";


// No persist logic, just a normal store
const PaymentStore = configureStore({
  reducer: {
    transaction: transactionReducer,
    airtime: airtimeReducer,
    mobile_data: mobileDataReducer,
    wallet: walletReducer,
    springcash: springcashReducer,
    recomDat: recomDataReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: true,
    }),
});

export default PaymentStore;
