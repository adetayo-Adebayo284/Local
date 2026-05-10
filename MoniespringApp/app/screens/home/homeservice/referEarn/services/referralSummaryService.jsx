import { Client, Databases, ID, Query } from "appwrite";
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  APPWRITE_DATABASE_ID,
  REFERRAL_SUMMARY_COLLECTION_ID,
} from "@env";

console.log("[ReferralSummaryService] env:", {
  APPWRITE_DATABASE_ID,
  REFERRAL_SUMMARY_COLLECTION_ID,
});

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);
const databases = new Databases(client);

function assertEnv() {
  if (!APPWRITE_DATABASE_ID) {
    throw new Error("Missing APPWRITE_DATABASE_ID env variable.");
  }
  if (!REFERRAL_SUMMARY_COLLECTION_ID) {
    throw new Error("Missing REFERRAL_SUMMARY_COLLECTION_ID env variable.");
  }
}

/**
 * Find summary doc by userId (returns null if not found)
 */
export async function referralSummaryByUserId(userId) {
  try {
    assertEnv();
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      REFERRAL_SUMMARY_COLLECTION_ID,
      [Query.equal("userId", userId), Query.limit(1)]
    );
    if (res?.documents?.length > 0) return res.documents[0];
    return null;
  } catch (err) {
    console.error("referralSummaryByUserId error:", err);
    throw err;
  }
}

/**
 * Create a new referral summary for a user (safe to call if one exists; will throw if duplicate id used)
 */
export async function createReferralSummaryForUser(userId, initial = {}) {
  try {
    assertEnv();
    const payload = {
      userId,
      totalEarned:
        typeof initial.totalEarned === "number" ? initial.totalEarned : 0.0,
      inviteeCount:
        typeof initial.inviteeCount === "number" ? initial.inviteeCount : 0,
      verifiedCount:
        typeof initial.verifiedCount === "number" ? initial.verifiedCount : 0,
      pendingCount:
        typeof initial.pendingCount === "number" ? initial.pendingCount : 0,
    };

    const created = await databases.createDocument(
      APPWRITE_DATABASE_ID,
      REFERRAL_SUMMARY_COLLECTION_ID,
      ID.unique(),
      payload
    );

    console.log("[ReferralSummary] created for user:", userId, created.$id);
    return created;
  } catch (err) {
    console.error("createReferralSummaryForUser error:", err);
    throw err;
  }
}

/**
 * Ensure a summary exists (returns existing or newly created doc)
 */
export async function referralSummaryForUser(userId) {
  try {
    assertEnv();
    const existing = await referralSummaryByUserId(userId);
    if (existing) return existing;
    return await createReferralSummaryForUser(userId);
  } catch (err) {
    console.error("referralSummaryForUser error:", err);
    throw err;
  }
}

/**
 * Helper to update summary fields by doc id (small wrapper)
 */
async function updateSummaryDoc(docId, fields) {
  try {
    assertEnv();
    const updated = await databases.updateDocument(
      APPWRITE_DATABASE_ID,
      REFERRAL_SUMMARY_COLLECTION_ID,
      docId,
      fields
    );
    return updated;
  } catch (err) {
    console.error("updateSummaryDoc error:", err);
    throw err;
  }
}

/**
 * Increment integer counters safely (reads doc then updates)
 */
export async function incrementInviteeCount(userId, by = 1) {
  try {
    const doc = await referralSummaryForUser(userId);
    const newVal = Number(doc.inviteeCount || 0) + Number(by);
    return await updateSummaryDoc(doc.$id, { inviteeCount: newVal });
  } catch (err) {
    console.error("incrementInviteeCount error:", err);
    throw err;
  }
}

export async function incrementVerifiedCount(userId, by = 1) {
  try {
    const doc = await referralSummaryForUser(userId);
    const newVal = Number(doc.verifiedCount || 0) + Number(by);
    return await updateSummaryDoc(doc.$id, { verifiedCount: newVal });
  } catch (err) {
    console.error("incrementVerifiedCount error:", err);
    throw err;
  }
}

export async function incrementPendingCount(userId, by = 1) {
  try {
    const doc = await referralSummaryForUser(userId);
    const newVal = Number(doc.pendingCount || 0) + Number(by);
    return await updateSummaryDoc(doc.$id, { pendingCount: newVal });
  } catch (err) {
    console.error("incrementPendingCount error:", err);
    throw err;
  }
}

/**
 * Add to totalEarned (double)
 */
export async function addToTotalEarned(userId, amount = 0.0) {
  try {
    amount = Number(amount || 0);
    if (!isFinite(amount)) throw new Error("Invalid amount");
    const doc = await referralSummaryForUser(userId);
    const newTotal = Number(doc.totalEarned || 0) + amount;
    return await updateSummaryDoc(doc.$id, { totalEarned: newTotal });
  } catch (err) {
    console.error("addToTotalEarned error:", err);
    throw err;
  }
}

/**
 * Replace full counts/total (useful for reconciliation)
 */
export async function setReferralSummary(
  userId,
  { totalEarned, inviteeCount, verifiedCount, pendingCount }
) {
  try {
    const doc = await referralSummaryForUser(userId);
    const fields = {};
    if (typeof totalEarned !== "undefined")
      fields.totalEarned = Number(totalEarned) || 0;
    if (typeof inviteeCount !== "undefined")
      fields.inviteeCount = Number(inviteeCount) || 0;
    if (typeof verifiedCount !== "undefined")
      fields.verifiedCount = Number(verifiedCount) || 0;
    if (typeof pendingCount !== "undefined")
      fields.pendingCount = Number(pendingCount) || 0;
    return await updateSummaryDoc(doc.$id, fields);
  } catch (err) {
    console.error("setReferralSummary error:", err);
    throw err;
  }
}
