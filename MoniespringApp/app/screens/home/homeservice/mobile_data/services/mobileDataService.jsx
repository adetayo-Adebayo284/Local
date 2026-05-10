import { databases, Query } from "../../../../../lib/appwrite";
import { APPWRITE_DATABASE_ID } from "@env";
import {
  normalizeMobileProvIcon,
  normalizeMobileLabelIc,
} from "../utils/mobileDataUtils";
const DATABASE_ID = APPWRITE_DATABASE_ID;
const MOBILE_DATA_COLLECTION_ID = "mobiledata_transactions";

export const saveMobileDataTransaction = async (data, usersDocId) => {
  try {
    if (!usersDocId) throw new Error("Missing usersDocId");

    const payload = {
      userId: String(usersDocId),
      phone: String(data?.phone ?? ""),
      amount: Number(data?.amount ?? data?.price) || 0,
      provider: String(data?.provider ?? ""),
      icon: normalizeMobileProvIcon(data?.icon ?? null),
      springcash: Number(data?.springcash) || 0,
      transactionNo:
        data?.transactionNo || (data?.meta && data.meta.transactionNo) || "",
      date: data?.date || new Date().toISOString(),
      status: String(data?.status ?? ""),
      paymentMethod: data?.paymentMethod ?? "",
      transactionType: String(data?.transactionType ?? "mobile_data"),
      usedSpring: Number(data?.usedSpring) || 0,
      paidFromWallet: Number(data?.paidFromWallet) || 0,

      // existing mobile-data fields
      plan: String(data?.plan ?? ""),
      category: String(data?.category ?? ""),
      volume: String(
        data?.volume ??
          data?.quotaLabel ??
          data?.quota ??
          (data?.quotaAmount != null ? String(data.quotaAmount) : undefined) ??
          data?.size ??
          ""
      ),
      size: String(data?.size ?? ""),
      validity: String(
        data?.validity ??
          data?.durationLabel ??
          data?.duration ??
          (data?.durationAmount != null
            ? String(data.durationAmount)
            : undefined) ??
          data?.day ??
          ""
      ),
      title: String(data?.title ?? ""),
      description: String(data?.description ?? ""),
      label: String(data?.label ?? ""),
      labelIcon: normalizeMobileLabelIc(data?.labelIcon),

      // --- recom-specific (now valid in Appwrite schema) ---
      transactionSubtype: String(data?.transactionSubtype ?? "standard"), // "standard" | "recom_data"
      bundleId: data?.bundleId ? String(data.bundleId) : "",
    };

    // whitelist only fields Appwrite actually knows about
    const ALLOWED_KEYS = new Set([
      "userId",
      "phone",
      "amount",
      "provider",
      "icon",
      "springcash",
      "transactionNo",
      "date",
      "status",
      "paymentMethod",
      "transactionType",
      "usedSpring",
      "paidFromWallet",
      "plan",
      "category",
      "volume",
      "size",
      "validity",
      "title",
      "description",
      "label",
      "labelIcon",
      "transactionSubtype",
      "bundleId",
    ]);

    const cleanedPayload = Object.fromEntries(
      Object.entries(payload).filter(([k]) => ALLOWED_KEYS.has(k))
    );
    console.log(
      "saveMobileDataTransaction -> cleanedPayload:",
      JSON.stringify(cleanedPayload, null, 2)
    );

    const res = await databases.createDocument(
      DATABASE_ID,
      MOBILE_DATA_COLLECTION_ID,
      "unique()",
      cleanedPayload
    );

    return res;
  } catch (err) {
    console.error("Error saving mobile data transaction:", err);
    throw err;
  }
};

export const fetchUserMobileDataTransactions = async (usersDocId) => {
  try {
    if (!usersDocId) throw new Error("Missing usersDocId");

    const res = await databases.listDocuments(
      DATABASE_ID,
      MOBILE_DATA_COLLECTION_ID,
      [Query.equal("userId", usersDocId), Query.orderDesc("$createdAt")]
    );

    return res.documents;
  } catch (err) {
    console.error("Error fetching mobile data transactions:", err);
    throw err;
  }
};
