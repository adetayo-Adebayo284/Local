import { databases, Query } from "../../../../../lib/appwrite";
import { APPWRITE_DATABASE_ID } from "@env";

const DATABASE_ID = APPWRITE_DATABASE_ID;
const AIRTIME_COLLECTION_ID = "airtime_transactions";

export const saveAirtimeTransaction = async (data, usersDocId) => {
  try {
    if (!usersDocId) throw new Error("Missing usersDocId");

    // defensive normalization: ensure phone/provider exist or set explicit empty string
    const phoneVal = data?.phone ?? data?.phoneNumber ?? "";
    const providerVal = data?.provider ?? "";

    if (!phoneVal) {
      console.warn(
        "[SAVE_AIRTIME] WARNING: phone is missing or empty in payload. This will fail Appwrite if attribute is required."
      );
    }

    const payload = {
      ...data,
      phone: String(phoneVal),
      provider: String(providerVal),
      transactionNo:
        data.transactionNo || (data.meta && data.meta.transactionNo) || null,
      springcash: Number(data.springcash) || 0,
      amount: Number(data.amount) || 0,
      usedSpring: Number(data.usedSpring) || 0,
      paidFromWallet: Number(data.paidFromWallet) || 0,
      userId: usersDocId,
      date: data.date || new Date().toISOString(),
    };

    const res = await databases.createDocument(
      DATABASE_ID,
      AIRTIME_COLLECTION_ID,
      "unique()",
      payload
    );

    return res;
  } catch (err) {
    console.error("Error saving airtime transaction:", err);
    throw err;
  }
};

/**
 * Fetch all transactions for current user
 */
export const fetchUserAirtimeTransactions = async (usersDocId) => {
  try {
    if (!usersDocId) throw new Error("Missing usersDocId");

    const res = await databases.listDocuments(
      DATABASE_ID,
      AIRTIME_COLLECTION_ID,
      [Query.equal("userId", usersDocId), Query.orderDesc("$createdAt")]
    );

    return res.documents;
  } catch (err) {
    /*   console.error("Error fetching airtime transactions:", err); */
    throw err;
  }
};
