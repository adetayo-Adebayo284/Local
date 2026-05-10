import { APPWRITE_FUNCTION_VERIFY_PAYMENT_PIN_ID } from "@env";
import { functions } from "../../../../lib/appwrite";

/**
 * verifyPayPin({ pin?, userDocId, mode? })
 * - mode: "check" -> existence-only (no pin required)
 * - mode: "verify" -> verify provided pin (default)
 */
export const verifyPayPin = async ({ pin, userDocId, mode = "verify" }) => {
  try {
    const payload = JSON.stringify({ pin, userDocId, mode });

    const execution = await functions.createExecution(
      APPWRITE_FUNCTION_VERIFY_PAYMENT_PIN_ID,
      payload,
      false
    );

   

    const isSuccess = execution.responseStatusCode === 200;

    let parsed = {};
    try {
      parsed =
        execution.responseBody && execution.responseBody.trim().length > 0
          ? JSON.parse(execution.responseBody)
          : {};
    } catch (err) {
      console.warn(
        "[verifyPayPin] failed parsing execution.responseBody:",
        err
      );
      parsed = {};
    }

    // Provide both the HTTP-level success and parsed body to caller
    return {
      success: isSuccess,
      data: parsed,
      __raw: {
        statusCode: execution.responseStatusCode,
        body: execution.responseBody,
      },
    };
  } catch (error) {
    console.error("[verifyPayPin] functions.createExecution failed:", error);
    return {
      success: false,
      data: {
        error: error.message || "Function execution crashed.",
      },
      __raw: null,
    };
  }
};
