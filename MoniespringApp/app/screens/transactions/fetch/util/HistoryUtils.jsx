import { normalizeStatus } from "../../utils/TransactionHistoryUtils";
import { formatOriginService } from "../../components/TransactionFilterMap";

/** Normalize Airtime DB record into history item */


export const normalizeAirtimeTxn = (txn) => {
  const meta = txn.meta ? JSON.parse(txn.meta) : {};
  return {
    ...txn,
    transactionNo: txn.transactionNo || txn.$id,
    amount: Number(txn.amount) || 0,
    status: normalizeStatus(txn.status),
    type: "outflow",
    icon: "airtime",
    providerIcon: txn.provider?.toLowerCase() || null,
    serviceKey: "airtime",
    title: "Airtime",
    label: txn.label || "airtime",
    meta,
    springcash: Number(txn.springcash) || Number(meta.springcash) || 0,
  };
};
/* MOBILE_DATA */

export const normalizeMobileDataTxn = (txn) => {
  const meta =
    txn.meta && typeof txn.meta === "string"
      ? JSON.parse(txn.meta)
      : txn.meta || {};

  const label = txn.label || txn.plan || "mobile_data";

  const springcashValue =
    Number(txn.springcash) || Number(meta.springcash) || 0;

  return {
    ...txn,
    transactionNo: txn.transactionNo || txn.$id,
    amount: Number(txn.amount) || 0,
    status: normalizeStatus(txn.status),
    type: (txn.type || "outflow").toLowerCase(),
    icon: "mobile_data",
    providerIcon: txn.provider ? String(txn.provider).toLowerCase() : null,
    serviceKey: "mobile_data",
    category: "mobile_data",
    title: "Mobile Data",
    label,
    meta: {
      ...meta,
      phone: txn.phone ?? meta.phone,
      plan: txn.plan ?? meta.plan,
      volume: txn.volume ?? meta.volume,
      size: txn.size ?? meta.size,
      validity: txn.validity ?? meta.validity,
    },
    springcash: springcashValue,
  };
};

/* SPRINGCASH */

export const normalizeSpringcashTxn = (txn) => {
  const meta = txn.meta
    ? typeof txn.meta === "string"
      ? JSON.parse(txn.meta)
      : txn.meta
    : {};

  // get origin service if present
  const originServiceRaw = txn.originService || meta.originService || "";
  const formattedOrigin =
    formatOriginService(originServiceRaw) || originServiceRaw || "unknown";

  const actualType = (txn.type || "").toLowerCase();
  const isOutflow = actualType === "outflow";
  let iconName;
  if (isOutflow) {
    iconName = originServiceRaw.toLowerCase() || "springcash";
  } else {
    // inflow reward = gift
    iconName = "springcash";
  }

  return {
    ...txn,
    transactionNo: txn.transactionNo || txn.$id,
    amount: Number(txn.amount) || 0,
    status: normalizeStatus(txn.status),
    type: actualType || "inflow",
    icon: iconName,
    serviceKey: "springcash",
    title: isOutflow
      ? `Spent on ${formattedOrigin}`
      : `Springcash Reward (${formattedOrigin})`,
    meta,
    originService: originServiceRaw,
  };
};
