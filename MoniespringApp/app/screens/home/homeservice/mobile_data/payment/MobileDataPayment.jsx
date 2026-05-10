import { applyPaymentDeductions } from "../../../../../Redux/utils/applyPaymentDeductions";
import { setMobileDataDetails } from "../redux/mobileDataSlice";
import {
  setCurrentTransaction,
  addTransactionToHistory,
} from "../../../../../Redux/utils/TransactionSlice";
import {
  generateTransactionDate,
  generateTransactionNo,
  buildHistoryItem,
  getPaymentMethods,
} from "../../../../transactions/utils/TransactionHistoryUtils";
import { saveMobileDataTransaction } from "../services/mobileDataService";
import { creditSpringcashDelayed } from "../../../../springasset/redux/SpringcashSlice";
import { normalizeMobileDataItems } from "../utils/mobileDataUtils";
import { adjustBundleStock } from "../mobile_gift/redux/recomDataSlice";

export const processMobileDataPayment =
  ({
    cost,
    applySpringCash = false,
    springcashEarned = 0,
    phone,
    provider,
    icon,
    status = "",
    plan = null,
    volume = null,
    size = null,
    validity = null,
    title = null,
    description = null,
    label = null,
    labelIcon = null,
    providerBonus = null,
    usersDocId,
    item = null,

    // NEW: recom-specific options
    transactionSubtype = "standard", // "standard" or "recom_data"
    bundleId = null,
    stockBefore = null, // numeric or null
  }) =>
  (dispatch, getState) => {
    const existing = (getState && getState().mobile_data) || {};
    const sourceItem = item ?? existing ?? {};

    // If recom item, ensure springcash is not given
    const effectiveSpringcashEarned =
      transactionSubtype === "recom_data" ? 0 : springcashEarned;

    // compute svc baseline using the normalize helper
    const normalized = normalizeMobileDataItems({
      planItem: sourceItem,
      phone: phone ?? sourceItem.phone ?? existing.phone,
      payAmount: cost ?? sourceItem.amount ?? existing.amount,
      springcashValue:
        effectiveSpringcashEarned ??
        sourceItem.springcash ??
        existing.springcash,
      providerName: provider ?? sourceItem.provider ?? existing.provider,
      providerIconRaw: icon ?? sourceItem.icon ?? existing.icon,
    });

    // apply payment deductions (same as before)
    const { ok, error, usedSpring, paidFromWallet } = applyPaymentDeductions({
      dispatch,
      getState,
      cost,
      applySpringCash,
      springcashEarned: effectiveSpringcashEarned,
      status,
      originService: "mobile_data",
      usersDocId,
    });
    if (!ok) return { ok, error };

    const paymentMethod = getPaymentMethods({
      usedSpring,
      needFromWallet: paidFromWallet,
      usedCard: 0,
    });

    const transactionNo = generateTransactionNo();
    const date = generateTransactionDate();
    const timestamp = Date.now();

    // Build final svc merging normalized base + explicit overrides
    const svc = {
      ...normalized,
      amount: cost ?? normalized.amount,
      springcash: effectiveSpringcashEarned ?? normalized.springcash,
      transactionNo,
      date,
      status,
      paymentMethod,
      transactionType: "mobile_data",
      usedSpring: usedSpring ?? 0,
      paidFromWallet: paidFromWallet ?? 0,

      plan: plan ?? normalized.plan,
      volume: String(
        volume ??
          normalized.volume ??
          normalized.quotaLabel ??
          (normalized.quotaAmount != null
            ? String(normalized.quotaAmount)
            : undefined) ??
          normalized.size ??
          ""
      ),
      size: size ?? normalized.size,
      validity:
        validity ??
        normalized.validity ??
        normalized.durationLabel ??
        (normalized.durationAmount != null
          ? String(normalized.durationAmount)
          : "") ??
        "",

      title: title ?? normalized.title,
      description: description ?? normalized.description,
      label: label ?? normalized.label,
      labelIcon: labelIcon ?? normalized.labelIcon,
      providerBonus: providerBonus ?? normalized.providerBonus,
    };

    // persist svc into slice
    dispatch(setMobileDataDetails(svc));

    // Build history item as you currently do
    const historyItem = buildHistoryItem({
      label: "mobile_data",
      title: svc.title || "Mobile Data",
      amount: svc.amount,
      status,
      type: "outflow",
      icon: "MobileData",
      timestamp,
      meta: {
        phone: svc.phone,
        provider: svc.provider,
        transactionNo,
        plan: svc.plan,
        volume: svc.volume,
        size: svc.size,
        validity: svc.validity,
      },
      svc,
      paymentMethod,
      usedSpring,
      paidFromWallet,
    });

    dispatch(
      setCurrentTransaction({ serviceKey: "mobile_data", details: historyItem })
    );
    dispatch(addTransactionToHistory(historyItem));

    // SAVE to backend on success
    if (status && status.toLowerCase() === "success" && usersDocId) {
      // If recom, compute stockAfter (defensive)
      const stockBeforeNum =
        stockBefore != null
          ? Number(stockBefore)
          : svc._raw?.stock ?? svc.stock ?? null;
      const stockAfterNum =
        typeof stockBeforeNum === "number" && !Number.isNaN(stockBeforeNum)
          ? Math.max(0, Math.floor(stockBeforeNum - 1))
          : null;

      // If recom, update local recom slice immediately
      if (transactionSubtype === "recom_data" && bundleId) {
        // dispatch adjust to update UI immediately
        try {
          dispatch(adjustBundleStock({ id: bundleId, delta: -1 }));
        } catch (err) {
          console.warn("Failed to adjust local recom stock:", err);
        }
      }

      // take an immutable snapshot to avoid accidental mutation by reducers/middleware
      const svcCopy = JSON.parse(JSON.stringify(svc));
      dispatch(setMobileDataDetails(svcCopy));

      // Build payload for backend save (include recom-specific fields), using svcCopy
      const payloadForSave = {
        phone: svcCopy.phone,
        amount: svcCopy.amount,
        provider: svcCopy.provider,
        icon: svcCopy.icon,
        springcash: svcCopy.springcash,
        transactionNo: svcCopy.transactionNo,
        date: svcCopy.date,
        status: svcCopy.status,
        paymentMethod: svcCopy.paymentMethod,
        transactionType: svcCopy.transactionType,
        usedSpring: svcCopy.usedSpring,
        paidFromWallet: svcCopy.paidFromWallet,
        userId: usersDocId,

        // mobile-data specific fields
        plan: svcCopy.plan || "",
        category: svcCopy.category || "",

        // defensive: prefer explicit volume/quota fields
        volume:
          svcCopy.volume ||
          svcCopy.quotaLabel ||
          (svcCopy.quotaAmount != null ? String(svcCopy.quotaAmount) : "") ||
          "",
        validity:
          svcCopy.validity ||
          svcCopy.durationLabel ||
          (svcCopy.durationAmount != null
            ? String(svcCopy.durationAmount)
            : "") ||
          "",

        size: svcCopy.size ?? null,
        title: svcCopy.title || "",
        description: svcCopy.description || "",
        label: svcCopy.label || "",
        labelIcon: svcCopy.labelIcon ?? false,

        // recom-specific additions:
        transactionSubtype,
        bundleId: bundleId ? String(bundleId) : "",
        quotaLabel: svcCopy.quotaLabel ?? svcCopy.volume ?? "",
        quotaAmount: svcCopy.quotaAmount ?? null,
        quotaUnit: svcCopy.quotaUnit ?? "",
        durationLabel: svcCopy.durationLabel ?? svcCopy.validity ?? "",
        durationAmount: svcCopy.durationAmount ?? null,
        durationUnit: svcCopy.durationUnit ?? "",
        price: svcCopy.price ?? svcCopy.amount ?? 0,

        priceLabel:
          svcCopy.priceLabel ?? String(svcCopy.price ?? svcCopy.amount ?? ""),
        stockBefore: stockBeforeNum,
        stockAfter: stockAfterNum,
        recomDocId: svcCopy.recomDocId ?? null,
        meta: svcCopy.meta ?? {},
      };

      // Save (reuses same mobile data collection so recom shows in same UI)
      saveMobileDataTransaction(payloadForSave, usersDocId)
        .then((res) => console.log("Saved MobileData to backend:", res.$id))
        .catch((err) =>
          console.error("Failed to save MobileData transaction:", err)
        );
    }

    // SPRINGCASH CREDIT — only for standard mobile-data, not recom_data
    if (
      status &&
      status.toLowerCase() === "success" &&
      usersDocId &&
      Number(effectiveSpringcashEarned) > 0 &&
      transactionSubtype !== "recom_data"
    ) {
      dispatch(
        creditSpringcashDelayed({
          amount: effectiveSpringcashEarned,
          originService: "mobile_data",
          usersDocId,
          originTransactionNo: transactionNo,
          delay: 2000,
        })
      );
    }

    return { ok: true, usedSpring, paidFromWallet };
  };
