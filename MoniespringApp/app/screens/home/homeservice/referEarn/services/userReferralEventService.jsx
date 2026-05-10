// userReferralEventService.js
import { Client, Databases, ID, Query } from "appwrite";
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  APPWRITE_DATABASE_ID,
  REFERRAL_EVENTS_COLLECTION_ID,
} from "@env";

import { incrementInviteeCount } from "./referralSummaryService";
console.log("[ReferralService] env:", {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  APPWRITE_DATABASE_ID,
  REFERRAL_EVENTS_COLLECTION_ID,
});

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);
const databases = new Databases(client);

function assertEnv() {
  if (!APPWRITE_DATABASE_ID) {
    throw new Error(
      "Missing APPWRITE_DATABASE_ID env variable. Please set it in your environment."
    );
  }
  if (!REFERRAL_EVENTS_COLLECTION_ID) {
    throw new Error(
      "Missing REFERRAL_EVENTS_COLLECTION_ID env variable. Please set it in your environment."
    );
  }
}

/**
 * Create a referral event (when referrer sends invite)
 */
export async function createReferralEvent({
  referrerUserId,
  referrerCode,
  inviteePhone,
}) {
  try {
    assertEnv();
    const payload = {
      referrerUserId,
      referrerCode,
      inviteePhone,
      inviteeUserId: null,
      stepsCompleted: 0,
      status: "pending",
      rewardAmount: null,
      // removed lastEventAt
    };

    const created = await databases.createDocument(
      APPWRITE_DATABASE_ID,
      REFERRAL_EVENTS_COLLECTION_ID,
      ID.unique(),
      payload
    );

    return created;
  } catch (err) {
    console.error("createReferralEvent error:", err);
    throw err;
  }
}

/**
 * Find referral event by code + invitee phone
 */
export async function findReferralEventByCodeAndPhone(
  referrerCode,
  inviteePhone
) {
  try {
    assertEnv();
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      REFERRAL_EVENTS_COLLECTION_ID,
      [
        Query.equal("referrerCode", referrerCode),
        Query.equal("inviteePhone", inviteePhone),
        Query.limit(1),
      ]
    );

    if (res.documents?.length > 0) return res.documents[0];
    return null;
  } catch (err) {
    console.error("findReferralEventByCodeAndPhone error:", err);
    throw err;
  }
}

/**
 * Link invitee to event on signup.
 */
export async function linkInviteeToEventOnSignup({
  referrerCode,
  inviteePhone,
  inviteeUserId,
}) {
  try {
    assertEnv();
    const eventDoc = await findReferralEventByCodeAndPhone(
      referrerCode,
      inviteePhone
    );
    if (!eventDoc) return null;

    const updated = await databases.updateDocument(
      APPWRITE_DATABASE_ID,
      REFERRAL_EVENTS_COLLECTION_ID,
      eventDoc.$id,
      {
        inviteeUserId,
        stepsCompleted: Math.max(1, eventDoc.stepsCompleted || 0),
        // removed lastEventAt
      }
    );

    // non-fatal: increment the referrer's inviteeCount in referral summary
    try {
      const referrerId = eventDoc.referrerUserId || null;
      if (referrerId) {
        await incrementInviteeCount(referrerId, 1);
      }
    } catch (summaryErr) {
      console.warn(
        "linkInviteeToEventOnSignup: incrementInviteeCount failed (non-fatal):",
        summaryErr
      );
    }

    return updated;
  } catch (err) {
    console.error("linkInviteeToEventOnSignup error:", err);
    throw err;
  }
}

/**
 * Generic update helper
 */
export async function updateReferralEvent(referralEventId, fields = {}) {
  try {
    assertEnv();
    // no lastEventAt added here
    const updated = await databases.updateDocument(
      APPWRITE_DATABASE_ID,
      REFERRAL_EVENTS_COLLECTION_ID,
      referralEventId,
      fields
    );
    return updated;
  } catch (err) {
    console.error("updateReferralEvent error:", err);
    throw err;
  }
}

/**
 * List referral events for a referrer
 */
export async function listReferralEventsForReferrer(
  referrerUserId,
  { limit = 50 } = {}
) {
  try {
    assertEnv();
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      REFERRAL_EVENTS_COLLECTION_ID,
      [Query.equal("referrerUserId", referrerUserId), Query.limit(limit)]
    );
    return res.documents || [];
  } catch (err) {
    console.error("listReferralEventsForReferrer error:", err);
    throw err;
  }
}

// add to userReferralEventService.js (below existing exports)
// required imports at top of file (ensure these exist)
import { APPWRITE_USERS_COLLECTION_ID } from "@env"; // add to env list at top
// client/databases are already defined earlier in the file

/**
 * Return invitees for a referrer with useful fields for UI.
 *
 * @param {string} referrerUserId - the users doc id of the referrer (usersDocId)
 * @param {object} opts
 *   - checkKycByUserDoc (boolean): if true, and inviteeUserId exists (or resolvable by phone),
 *       fetch invitee user doc and set verified = (userTier >= 2)
 *   - resolveByPhone (boolean): if true, try to find users doc by inviteePhone when inviteeUserId missing
 *   - limit (number): pass to listReferralEventsForReferrer
 */

export async function getInviteesForReferrer(referrerUserId, opts = {}) {
  const { checkKycByUserDoc = true, resolveByPhone = true, limit = 200 } = opts;
  try {
    assertEnv();

    // 1) fetch events for this referrer
    const events = await listReferralEventsForReferrer(referrerUserId, {
      limit,
    });

    // 2) map to invitee list with optional KYC check
    const invitees = await Promise.all(
      (events || []).map(async (ev) => {
        const stepsCompleted = Number(ev.stepsCompleted ?? 0) || 0;

        const row = {
          id: ev.$id,
          phone: ev.inviteePhone || null,
          inviteeUserId: ev.inviteeUserId || null,
          stepsCompleted,
          status: (ev.status && String(ev.status)) || "pending",
          verified: false,
          // Add this:
          $createdAt: ev.$createdAt
            ? (() => {
                const d = new Date(ev.$createdAt);
                const months = [
                  "Jan",
                  "Feb",
                  "Mar",
                  "Apr",
                  "May",
                  "Jun",
                  "Jul",
                  "Aug",
                  "Sep",
                  "Oct",
                  "Nov",
                  "Dec",
                ];
                const month = months[d.getUTCMonth()];
                const day = ("0" + d.getUTCDate()).slice(-2);
                const year = d.getUTCFullYear();
                return `${month} ${day}, ${year}`;
              })()
            : "Unknown date",
        };

        // resolve by phone if needed
        if (!row.inviteeUserId && resolveByPhone && row.phone) {
          try {
            const listRes = await databases.listDocuments(
              APPWRITE_DATABASE_ID,
              APPWRITE_USERS_COLLECTION_ID,
              [Query.equal("phone", row.phone), Query.limit(1)]
            );
            if (listRes?.documents?.length > 0) {
              row.inviteeUserId = listRes.documents[0].$id;
            }
          } catch (e) {
            console.warn(
              "getInviteesForReferrer: resolve by phone failed",
              e?.message || e
            );
          }
        }

        // check KYC if requested
        if (checkKycByUserDoc && row.inviteeUserId) {
          try {
            const inviteeDoc = await databases.getDocument(
              APPWRITE_DATABASE_ID,
              APPWRITE_USERS_COLLECTION_ID,
              row.inviteeUserId
            );

            const userTier = Number(inviteeDoc?.userTier ?? 0) || 0;
            const serverVerified = userTier >= 2;

            row.verified = Boolean(serverVerified);

            if (!ev.status || ev.status === "pending") {
              row.status = serverVerified ? "verified" : row.status;
            }
          } catch (e) {
            console.warn(
              "getInviteesForReferrer: failed to read invitee user doc",
              e?.message || e
            );
            row.verified = false;
          }
        } else {
          row.verified = false;
        }

        return row;
      })
    );

    return invitees;
  } catch (err) {
    console.error("getInviteesForReferrer error:", err);
    throw err;
  }
}
