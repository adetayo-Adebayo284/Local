import { debitAndSync, ACCOUNT } from "../store/walletSlice.jsx";
import { normalizeStatus } from "../../screens/transactions/utils/TransactionHistoryUtils.jsx";
import { getSpringcashDebit } from "../../screens/springasset/payment/SpringcashPayment.jsx";

export const applyPaymentDeductions = ({
  dispatch,
  getState,
  cost,
  applySpringCash = false,
  springcashEarned = 0,
  status = "",
  originService = "unknown",
  usersDocId,
}) => {
  const { wallet } = getState();
  const numCost = Number(cost) || 0;
  const haveSpring = Number(wallet.springCash) || 0;
  const haveWallet = Number(wallet.walletBalance) || 0;
  const earned = Number(springcashEarned) || 0;
  const usedSpring = applySpringCash ? Math.min(numCost, haveSpring) : 0;
  const needFromWallet = numCost - usedSpring;
  const ns = normalizeStatus(status);

  if (ns === "success") {
    if (needFromWallet > haveWallet) {
      return { ok: false, error: "Insufficient wallet balance" };
    }

    // If user applied springcash to pay, delegate the springcash debit action
    // to getSpringcashDebit which will handle the wallet mutation + history + save.
    if (usedSpring > 0) {
      dispatch(
        getSpringcashDebit({
          amount: usedSpring,
          originService,
          usersDocId,
        })
      );
    }

    // Deduct the rest from main wallet (this belongs here)
    if (needFromWallet > 0) {
      dispatch(
        debitAndSync({
          account: ACCOUNT.WALLET,
          amount: needFromWallet,
          reason: `${originService}_wallet_payment`,
        })
      );
    }

    // NOTE: We intentionally do NOT credit springcash here.
    // The caller (processAirtimePayment) will schedule getSpringcashCredit
    // AFTER it has pushed the airtime history so ordering is guaranteed.
  }

  return {
    ok: true,
    usedSpring: ns === "success" ? usedSpring : 0,
    paidFromWallet: ns === "success" ? needFromWallet : 0,
  };
};
