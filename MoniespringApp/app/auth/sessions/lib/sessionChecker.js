import { databases } from "../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_USER_SESSIONS_COLLECTION_ID,
} from "@env";

/**
 * Low-level: reads the session doc and returns structured result
 */
async function _readSessionDoc(userDocId) {
  const docId = `user_session_${userDocId}`;
  const doc = await databases.getDocument(
    APPWRITE_DATABASE_ID,
    APPWRITE_USER_SESSIONS_COLLECTION_ID,
    docId
  );
  const serverSessionId =
    doc?.data?.sessionId ||
    doc?.sessionId ||
    doc?.data?.session_id ||
    doc?.session_id ||
    null;
  return { doc, serverSessionId };
}

/**
 * Exports:
 *  - triggerSessionCheck({ userDocId, currentSessionId, onSessionInvalidated, cooldownMs })
 *  - resetSessionCheckLock()
 */
let _lastTriggerAt = 0;
let _invalidationCalled = false;

export async function triggerSessionCheck({
  userDocId,
  currentSessionId,
  onSessionInvalidated,
  cooldownMs = 1000,
  immediateInvalidationDelayMs = 1, // delay before calling invalidation to avoid paint race
} = {}) {
  if (!userDocId) return { skipped: true, reason: "no-userDocId" };

  const now = Date.now();
  if (_invalidationCalled)
    return { skipped: true, reason: "invalidation-called" };
  if (now - _lastTriggerAt < cooldownMs)
    return { skipped: true, reason: "cooldown" };
  _lastTriggerAt = now;

  try {
    const { doc, serverSessionId } = await _readSessionDoc(userDocId);

    // No server session found -> invalid
    if (!serverSessionId) {
      // call handler after a short delay so UI can paint
      if (!_invalidationCalled) {
        _invalidationCalled = true;
        if (typeof onSessionInvalidated === "function") {
          setTimeout(() => {
            try {
              onSessionInvalidated(null, { reason: "not-found", doc });
            } catch (e) {
              // swallow
              console.warn(
                "[sessionChecker] onSessionInvalidated threw:",
                e?.message || e
              );
            }
          }, immediateInvalidationDelayMs);
        }
      }
      return { invalid: true, serverSessionId: null, doc };
    }

    if (serverSessionId !== currentSessionId) {
      if (!_invalidationCalled) {
        _invalidationCalled = true;
        if (typeof onSessionInvalidated === "function") {
          setTimeout(() => {
            try {
              onSessionInvalidated(serverSessionId, {
                reason: "mismatch",
                doc,
              });
            } catch (e) {
              console.warn(
                "[sessionChecker] onSessionInvalidated threw:",
                e?.message || e
              );
            }
          }, immediateInvalidationDelayMs);
        }
      }
      return { invalid: true, serverSessionId, doc };
    }

    // valid
    return { valid: true, serverSessionId, doc };
  } catch (err) {
    const msg = String(err?.message || err || "");
    if (msg.includes("404") || msg.toLowerCase().includes("not found")) {
      if (!_invalidationCalled) {
        _invalidationCalled = true;
        if (typeof onSessionInvalidated === "function") {
          setTimeout(() => {
            try {
              onSessionInvalidated(null, { reason: "not-found" });
            } catch (e) {
              console.warn(
                "[sessionChecker] onSessionInvalidated threw:",
                e?.message || e
              );
            }
          }, immediateInvalidationDelayMs);
        }
      }
      return { invalid: true, serverSessionId: null, error: null };
    }

    // transient error -> treat as "valid" for UX and surface the error
    console.warn(
      "[sessionChecker] transient error reading session:",
      err?.message || err
    );
    return { valid: true, serverSessionId: null, error: err };
  }
}

export function resetSessionCheckLock() {
  _lastTriggerAt = 0;
  _invalidationCalled = false;
}
