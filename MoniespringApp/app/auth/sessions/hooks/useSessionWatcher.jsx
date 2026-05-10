import { useEffect, useRef } from "react";
import { databases } from "../../../lib/appwrite";

import {
  APPWRITE_DATABASE_ID,
  APPWRITE_USER_SESSIONS_COLLECTION_ID,
} from "@env";

/**
 * useSessionWatcher - polling only (robust across RN)
 * - userDocId: string (required) — your user doc id (the one you pass as userDocId)
 * - currentSessionId: string (required) — the local device session id to compare
 * - onSessionInvalidated(newSessionId, meta) — called once when change detected
 * - pollInterval: ms (optional, default 5000)
 */
export default function useSessionWatcher({
  userDocId,
  currentSessionId,
  onSessionInvalidated,
  pollInterval = 5000,
}) {
  const currentRef = useRef(currentSessionId);
  useEffect(() => {
    currentRef.current = currentSessionId;
  }, [currentSessionId]);

  useEffect(() => {
    if (!userDocId) return undefined;
    let mounted = true;
    let timer = null;
    const called = { value: false };

    const docId = `user_session_${userDocId}`;

    const extractSessionIdFromDoc = (doc) => {
      if (!doc) return null;
      if (doc?.data && typeof doc.data === "object") {
        return (
          doc.data.sessionId ||
          doc.sessionId ||
          doc.data.session_id ||
          doc.session_id ||
          null
        );
      }
      return doc.sessionId || doc.session_id || doc.$id || null;
    };

    const callInvalidationOnce = (newSessionId, meta = {}) => {
      if (called.value) return;
      called.value = true;
      try {
        if (!mounted) return;
        if (typeof onSessionInvalidated === "function") {
          onSessionInvalidated(newSessionId, meta);
        } else {
          console.warn("[useSessionWatcher] onSessionInvalidated not provided");
        }
      } catch (e) {
        console.error(
          "[useSessionWatcher] onSessionInvalidated threw:",
          e?.message || e
        );
      }
    };

    const checkOnce = async () => {
      try {
        const doc = await databases.getDocument(
          APPWRITE_DATABASE_ID,
          APPWRITE_USER_SESSIONS_COLLECTION_ID,
          docId
        );
        const serverSessionId = extractSessionIdFromDoc(doc);
        if (!serverSessionId) {
          callInvalidationOnce(null, { reason: "no-doc-or-no-sessionId", doc });
          return;
        }
        if (serverSessionId !== currentRef.current) {
          callInvalidationOnce(serverSessionId, { reason: "mismatch", doc });
          return;
        }
      } catch (err) {
        const msg = String(err?.message || err || "");
        if (msg.includes("404") || msg.toLowerCase().includes("not found")) {
          callInvalidationOnce(null, { reason: "not-found" });
          return;
        }
        // only log unexpected transient errors
        if (!msg.toLowerCase().includes("not found")) {
        }
      }
    };

    (async () => {
      await checkOnce();
      if (!called.value) {
        timer = setInterval(() => {
          checkOnce();
        }, pollInterval);
      }
    })();

    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
    };
  }, [userDocId, pollInterval, onSessionInvalidated]);
}
