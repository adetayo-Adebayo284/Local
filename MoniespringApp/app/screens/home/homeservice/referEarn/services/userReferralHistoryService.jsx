// referralHistoryService.js
import { Client, Databases, ID, Query } from "appwrite";
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  APPWRITE_DATABASE_ID,
  REFERRAL_HISTORY_COLLECTION_ID,
} from "@env";

import {
  incrementInviteeCount,
  incrementVerifiedCount,
  addToTotalEarned,
} from "./referralSummaryService";

console.log("[ReferralHistoryService] env:", {
  APPWRITE_DATABASE_ID,
  REFERRAL_HISTORY_COLLECTION_ID,
});

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);
const databases = new Databases(client);

function assertHistoryEnv() {
  if (!APPWRITE_DATABASE_ID) {
    throw new Error("Missing APPWRITE_DATABASE_ID env variable.");
  }
  if (!REFERRAL_HISTORY_COLLECTION_ID) {
    throw new Error(
      "Missing REFERRAL_HISTORY_COLLECTION_ID env variable. Please set it."
    );
  }
}

/**
 * Append a referral history record
 */
export async function appendReferralHistory({
  referralId,
  referrerUserId,
  inviteeUserId = null,
  inviteePhone = null,
  eventType,
  amount = null,
  statusSnapshot = null,
  metadata = null,
}) {
  try {
    assertHistoryEnv();

    const payload = {
      referralId,
      referrerUserId,
      inviteeUserId,
      inviteePhone,
      eventType,
      amount,
      statusSnapshot,
      metadata,
    };

    const created = await databases.createDocument(
      APPWRITE_DATABASE_ID,
      REFERRAL_HISTORY_COLLECTION_ID,
      ID.unique(),
      payload
    );

    try {
      if (referrerUserId) {
        // map event types to summary updates — tweak as needed
        if (eventType === "registration") {
          await incrementInviteeCount(referrerUserId, 1);
        } else if (eventType === "verification") {
          await incrementVerifiedCount(referrerUserId, 1);
        } else if (eventType === "reward" || eventType === "reward_granted") {
          // amount expected to be numeric
          const amt = Number(amount || 0);
          if (amt > 0) await addToTotalEarned(referrerUserId, amt);
        }
      }
    } catch (summaryErr) {
      console.warn(
        "appendReferralHistory: referral summary update failed (non-fatal):",
        summaryErr
      );
    }

    return created;
  } catch (err) {
    console.error("appendReferralHistory error:", err);
    throw err;
  }
}

/**
 * List referral history for a specific referral
 */
export async function listHistoryForReferral(referralId, { limit = 50 } = {}) {
  try {
    assertHistoryEnv();

    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      REFERRAL_HISTORY_COLLECTION_ID,
      [Query.equal("referralId", referralId), Query.limit(limit)]
    );

    return res.documents || [];
  } catch (err) {
    console.error("listHistoryForReferral error:", err);
    throw err;
  }
}
