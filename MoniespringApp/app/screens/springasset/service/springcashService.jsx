import { databases, Query } from "../../../lib/appwrite";
import { APPWRITE_DATABASE_ID } from "@env";

const DATABASE_ID = APPWRITE_DATABASE_ID;
const SPRINGCASH_COLLECTION_ID = "springcash_transactions";

export const saveSpringcashTransaction = async (data, usersDocId) => {
  try {
    let metaObj = {};
    try {
      metaObj =
        typeof data.meta === "string" ? JSON.parse(data.meta) : data.meta || {};
    } catch {
      metaObj = data.meta || {};
    }

    const originTransactionNo =
      metaObj.originTransactionNo || data.originTransactionNo || null;

    const metaToSave = { ...metaObj, originTransactionNo };

    const payload = {
      userId: usersDocId,
      amount: data.amount,
      type: data.type,
      status: data.status,
      transactionType: data.transactionType,
      transactionNo: data.meta?.transactionNo || data.transactionNo,
      date: data.date,
      timestamp: data.timestamp || Date.now(),
      title: data.title || "Springcash Reward",
      label: data.label || "springcash_reward",
      icon: data.icon || "springcash",
      creditedAccount: data.creditedAccount || "Springcash",

      originService:
        data.meta?.originService || data.originService || "unknown",

      // store meta as a JSON string (Appwrite meta column)
      meta: JSON.stringify(metaToSave),
    };

    return await databases.createDocument(
      DATABASE_ID,
      SPRINGCASH_COLLECTION_ID,
      "unique()",
      payload
    );
  } catch (err) {
    console.error("❌ Failed to save Springcash:", err);
    throw err;
  }
};

export const fetchSpringcashTransactions = async (usersDocId) => {
  try {
    const res = await databases.listDocuments(
      DATABASE_ID,
      SPRINGCASH_COLLECTION_ID,
      [Query.equal("userId", usersDocId), Query.orderDesc("$createdAt")]
    );
    return res.documents;
  } catch (err) {
    /*  console.error("❌ Error fetching Springcash transactions:", err); */
    throw err;
  }
};
