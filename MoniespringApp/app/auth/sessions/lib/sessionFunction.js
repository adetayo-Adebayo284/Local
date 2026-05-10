import { Client, Functions } from "appwrite";
import {
  APPWRITE_PROJECT_ID,
  APPWRITE_ENDPOINT,
  SESSION_GUARD_FUNCTION_ID,
} from "@env"; 

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

const functions = new Functions(client);

/**
 * Safely execute the session-guard function with retry.
 * @param {object} payload - Action payload (e.g., { action: "upsertSession", ... })
 * @returns {Promise<object>} Function response (e.g., { success: true, doc: ... })
 */
// sessionFunction.js
// robust executeWithRetry — replace existing implementation
async function executeWithRetry(payload, retries = 1) {
  // Actions that must not be retried by caller
  const noRetryActions = [
    "enforceSingleDevice",
    "upsertSession", // <-- ensure this matches your payload.action
    "markInactive",
  ];
  if (noRetryActions.includes(payload.action)) {
    retries = 1;
  }

  const pollIntervalMs = 500;
  const pollTimeoutMs = 15000; // max wait for function completion

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(
        `[sessionFunction] Running attempt ${attempt} for action: ${payload.action}`
      );

      // create execution (returns an execution wrapper with $id)
      const execution = await functions.createExecution(
        SESSION_GUARD_FUNCTION_ID,
        JSON.stringify(payload)
      );
      const execId = execution?.$id || execution?.id || null;

      // If createExecution returned a final response with a body, try parse it first
      const tryParse = (raw) => {
        if (!raw) return null;
        try {
          return JSON.parse(raw);
        } catch {
          return null;
        }
      };

      // If there's immediate output fields, try them
      let parsedOutput =
        tryParse(execution?.responseBody) ||
        tryParse(execution?.stdout) ||
        tryParse(execution?.output);

      // If we didn't get a parsed output and we have an execId, poll until completion
      if (!parsedOutput && execId) {
        const start = Date.now();
        let finishedExec = execution;
        while (Date.now() - start < pollTimeoutMs) {
          // get latest execution wrapper
          finishedExec = await functions.getExecution(execId);
          // attempt to parse responseBody / stdout
          parsedOutput =
            tryParse(finishedExec?.responseBody) ||
            tryParse(finishedExec?.stdout) ||
            tryParse(finishedExec?.output);
          // finished if parsedOutput exists OR execution status indicates finished
          const status = (finishedExec?.status || "").toString().toLowerCase();
          if (
            parsedOutput ||
            status === "completed" ||
            status === "failed" ||
            status === "rejected"
          ) {
            break;
          }
          await new Promise((r) => setTimeout(r, pollIntervalMs));
        }
        // If still no parsed output, but we have responseBody or stdout as text, attach them raw
        if (!parsedOutput && execId) {
          parsedOutput = {};
          if (
            finishedExec?.responseBody &&
            typeof finishedExec.responseBody === "string"
          ) {
            try {
              parsedOutput = JSON.parse(finishedExec.responseBody);
            } catch {
              parsedOutput._raw = finishedExec.responseBody;
            }
          } else if (finishedExec?.stdout) {
            try {
              parsedOutput = JSON.parse(finishedExec.stdout);
            } catch {
              parsedOutput._raw = finishedExec.stdout;
            }
          }
        }
      }

      // Normalize output object
      const output = parsedOutput || {};

      // If the function indicated failure in its payload, throw with useful message
      if (!output.success) {
        // prefer explicit error field, then raw text, then execution wrapper
        const errMsg =
          output.error ||
          output.message ||
          execution?.responseBody ||
          execution?.stdout ||
          JSON.stringify(execution).slice(0, 200);
        throw new Error(`Function failed: ${errMsg}`);
      }

      // Success
      return output;
    } catch (err) {
      if (attempt === retries) {
        // surface the real error on final attempt
        console.error(
          `[sessionFunction] final attempt ${attempt} failed for ${payload.action}:`,
          err?.message || err
        );
        throw err;
      }
      console.warn(
        `[sessionFunction] attempt ${attempt} failed for ${payload.action}: ${
          err?.message || err
        }. Retrying...`
      );
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

/**
 * Enforce single device: Calls "enforceSingleDevice" action.
 * @param {string} userId - Appwrite user ID (or users doc ID for auto-resolve)
 * @param {string|null} [preserveSessionId] - Optional: Session to keep
 * @returns {Promise<{ deleted: string[], remainingSessionsCount: number }>}
 */
export async function enforceSingleDevice(userId, preserveSessionId = null) {
  const payload = {
    action: "enforceSingleDevice",
    userId,
    ...(preserveSessionId && { preserveSessionId }),
    preserveMostRecent: true,
  };

  const result = await executeWithRetry(payload);
  return {
    deleted: result.deleted || [],
    remainingSessionsCount: result.remainingSessionsCount || 0,
  };
}

/**
 * Upsert user session doc: Calls "upsertSession" action.
 * @param {object} params - { userDocId, appwriteId, sessionId, deviceInfo, sessionMeta }
 * @returns {Promise<object>} Updated/created doc
 */
export async function upsertUserSession(params) {
  const payload = {
    action: "upsertSession",
    userDocId: params.userDocId,
    appwriteId: params.appwriteId || null,
    sessionId: params.sessionId,
    deviceInfo: params.deviceInfo || {},
    sessionMeta: params.sessionMeta || {},
  };
  const result = await executeWithRetry(payload);
  return result.doc;
}

/**
 * Mark session inactive: Calls "markInactive" action.
 * @param {object} params - { userDocId } or { sessionId }
 * @returns {Promise<object|null>} Updated doc or null if not found
 */
export async function markSessionInactive(params) {
  const payload = {
    action: "markInactive",
    ...(params.userDocId && { userDocId: params.userDocId }),
    ...(params.sessionId && { sessionId: params.sessionId }),
  };
  try {
    const result = await executeWithRetry(payload);
    return result.updatedDoc;
  } catch (err) {
    if (
      err.message.includes("No session doc") ||
      err.message.includes("missing userId")
    ) {
      console.warn("[markSessionInactive] Graceful fail:", err.message);
      return null;
    }
    throw err;
  }
}

/**
 * Re-export getCurrentSessionId for convenience.
 */
export { getCurrentSessionId } from "./deviceService"; 
