// walletUtils.js
import { ACCOUNT, safeFloat } from "../store/walletSlice";

export const ACCOUNT_KEYS = Object.values(ACCOUNT);

/**
 * Check if a payment amount is affordable.
 * @param {object} params
 * @param {number|string} params.amount - amount in Naira (e.g. "150" or 150)
 * @param {object} params.balances - { walletBalance, referralBalance, springCash }
 * @param {string} [params.account='wallet'] - ACCOUNT.WALLET | ACCOUNT.REFERRAL
 * @param {boolean} [params.allowSpring=false] - if true, allow springCash to be used with wallet
 * @returns {{ok: boolean, deficit?: number, balanceChecked: number}}
 */
export function canAfford({
  amount,
  balances,
  account = ACCOUNT.WALLET,
  allowSpring = false,
}) {
  const amt = safeFloat(amount, 0);
  if (!ACCOUNT_KEYS.includes(account)) {
    return { ok: false, deficit: amt, balanceChecked: 0 };
  }

  const wallet = safeFloat(balances.walletBalance, 0);
  const referral = safeFloat(balances.referralBalance, 0);
  const springCash = safeFloat(balances.springCash, 0);

  let available = 0;
  if (allowSpring) {
    // spendable includes wallet + springCash (you can change logic to prefer wallet first)
    available = wallet + springCash;
  } else if (account === ACCOUNT.WALLET) {
    available = wallet;
  } else if (account === ACCOUNT.REFERRAL) {
    available = referral;
  } else {
    available = wallet;
  }

  if (available >= amt) return { ok: true, balanceChecked: available };
  return {
    ok: false,
    deficit: Number((amt - available).toFixed(2)),
    balanceChecked: available,
  };
}
