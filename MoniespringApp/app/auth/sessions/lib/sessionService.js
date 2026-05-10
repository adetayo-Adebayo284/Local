// sessionService.js
import {
  APPWRITE_ENDPOINT,
  APPWRITE_PROJECT_ID,
  SESSION_GUARD_FUNCTION_ID,
  APPWRITE_API_KEY,
} from "@env";

/**
 * Fail-fast: make missing function id obvious at runtime.
 * This prevents the code from building a URL like /functions/undefined/...
 */
if (!SESSION_GUARD_FUNCTION_ID) {
  throw new Error(
    "SESSION_GUARD_FUNCTION_ID is not set at runtime. Set it in your .env (or env provider) and rebuild the app."
  );
}

/** Helper: normalize endpoint to avoid double /v1 or trailing slashes */
function normalizeEndpoint(ep) {
  if (!ep) return ep;
  return ep.replace(/\/v1\/?$/i, "").replace(/\/$/, "");
}

/** Small utility to mask the API key in logs (don't print full key) */
function maskKey(k) {
  if (!k) return null;
  if (k.length <= 8) return "****";
  return k.slice(0, 4) + "..." + k.slice(-4);
}

/**
 * Execute the Session Guard function.
 * Accepts a single object as payload to avoid positional confusion.
 *
 * The function execution endpoint expects body: { body: "<stringified-payload>" }
 * Some Appwrite variants use `data` instead — we send both (body + data) stringified.
 */
async function executeSessionGuard(actionPayload = {}) {
  const endpoint = normalizeEndpoint(APPWRITE_ENDPOINT);
  if (!endpoint) {
    throw new Error("APPWRITE_ENDPOINT is not configured");
  }

  const url = `${endpoint}/v1/functions/${SESSION_GUARD_FUNCTION_ID}/executions`;

  const headers = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": APPWRITE_PROJECT_ID,
    Accept: "application/json",
  };

  if (!actionPayload.useSession) {
    if (!APPWRITE_API_KEY) {
      throw new Error("APPWRITE_API_KEY is required for API-key calls");
    }
    headers["X-Appwrite-Key"] = APPWRITE_API_KEY;
  }

  // Appwrite expects payload under "body" (string) in some deployments and "data" in others.
  // Send both to be robust across Appwrite versions/wrappers.
  const serialized = JSON.stringify(actionPayload);
  const body = { body: serialized, data: serialized };
  const fetchOptions = { method: "POST", headers, body: JSON.stringify(body) };

  // Include credentials for session-based calls (browsers only; RN cookie caveat)
  if (actionPayload.useSession) {
    fetchOptions.credentials = "include";
  }

  // Helpful debug while developing — remove or reduce in production
  try {
    console.debug("[executeSessionGuard] URL:", url);
    console.debug(
      "[executeSessionGuard] outgoing payload keys:",
      Object.keys(body)
    );
    console.debug("[executeSessionGuard] actionPayload preview:", {
      action: actionPayload.action,
      userId: actionPayload.userId || actionPayload.userDocId || null,
      useSession: !!actionPayload.useSession,
      preserveSessionId: actionPayload.preserveSessionId || null,
    });
    console.debug("[executeSessionGuard] headers preview:", {
      "X-Appwrite-Project": APPWRITE_PROJECT_ID,
      "X-Appwrite-Key": maskKey(APPWRITE_API_KEY),
    });
    console.debug(
      "[executeSessionGuard:DEBUG] final outgoing body string:",
      JSON.stringify(body)
    );
  } catch (e) {
    /* ignore logging failures */
  }

  // perform the call and surface a clearer error if something goes wrong
  let res;
  let exec;
  try {
    res = await fetch(url, fetchOptions);
  } catch (networkErr) {
    // network error (DNS, TCP, etc)
    throw new Error(
      `Session Guard network error: ${networkErr?.message || networkErr}`
    );
  }

  try {
    exec = await res.json().catch(() => null); // Appwrite execution object
  } catch {
    exec = null;
  }

  if (!res.ok) {
    // Try to pull a meaningful summary from the execution wrapper if present
    const execSummary = exec
      ? JSON.stringify(exec).slice(0, 2000)
      : await res.text().catch(() => "");
    throw new Error(
      `Session Guard failed (${res.status}): ${execSummary || res.statusText}`
    );
  }

  // Try parse the function's responseBody (string) into JSON so callers get the actual function result
  let parsedResult = null;
  try {
    if (
      exec &&
      typeof exec.responseBody === "string" &&
      exec.responseBody.length
    ) {
      parsedResult = JSON.parse(exec.responseBody);
    } else if (exec && exec.stdout && exec.stdout.length) {
      try {
        parsedResult = JSON.parse(exec.stdout);
      } catch (e) {
        parsedResult = null;
      }
    }
  } catch (e) {
    parsedResult = null;
  }

  // Return both the execution wrapper and parsed function result
  return { execution: exec, result: parsedResult };
}

/* ─────────────────────────────────────────────
   Session Guard Wrappers (single-object API)
   Each function now accepts an optional second param `opts`:
     - opts.useSession (boolean) overrides the default
────────────────────────────────────────────── */

export const checkSessions = ({ userId }, opts = {}) =>
  executeSessionGuard({
    action: "check",
    userId,
    useSession: opts.useSession ?? false,
  });

export const enforceSingleDevice = ({ userId, preserveSessionId }, opts = {}) =>
  executeSessionGuard({
    action: "enforceSingleDevice",
    userId,
    preserveSessionId,
    useSession: opts.useSession ?? true,
  });

export const upsertSession = (
  { appwriteId, userDocId, sessionId, deviceInfo = {}, sessionMeta = {} },
  opts = {}
) =>
  executeSessionGuard({
    action: "upsertSession",
    userId: appwriteId,
    userDocId,
    sessionId,
    deviceInfo,
    sessionMeta,
    useSession: opts.useSession ?? true,
  });

export const markInactive = (
  { userId = null, userDocId = null, sessionId = null },
  opts = {}
) =>
  executeSessionGuard({
    action: "markInactive",
    userId,
    userDocId,
    sessionId,
    useSession: opts.useSession ?? true,
  });

export const listSessions = ({ userId }, opts = {}) =>
  executeSessionGuard({
    action: "list",
    userId,
    useSession: opts.useSession ?? true,
  });

export const deleteSession = ({ userId, sessionId }, opts = {}) =>
  executeSessionGuard({
    action: "delete",
    userId,
    sessionId,
    useSession: opts.useSession ?? true,
  });

// Notes:
// - Remove or silence debug console.debug lines in production.
// - For React Native: if you call with useSession: true, ensure cookies are managed (Appwrite SDK or cookie manager).
// - Do NOT embed APPWRITE_API_KEY in production mobile apps.
