// import { APPWRITE_FUNCTION_VERIFY_PASSCODE_ID } from "@env";
// import { functions } from "../../lib/appwrite";

// export const verifyPasscodePin = async ({ pin, userDocId }) => {
//   try {
//     const payload = JSON.stringify({ pin, userDocId });
//     const execution = await functions.createExecution(
//       APPWRITE_FUNCTION_VERIFY_PASSCODE_ID,
//       payload,
//       false
//     );

//     const isSuccess = execution.responseStatusCode === 200;

//     let parsed = {};
//     try {
//       parsed =
//         execution.responseBody && execution.responseBody.trim().length > 0
//           ? JSON.parse(execution.responseBody)
//           : {};
//     } catch (_) {}
//     return {
//       success: isSuccess,
//       data: parsed,
//     };
//   } catch (error) {
//     return {
//       success: false,
//       data: {
//         error: error.message || "Function execution crashed.",
//       },
//     };
//   }
// };

import { APPWRITE_FUNCTION_VERIFY_PASSCODE_ID } from "@env";
import { functions } from "../../lib/appwrite";

export const verifyPasscodePin = async ({ pin, userDocId }) => {
  try {
    const payload = JSON.stringify({ pin, userDocId });
    const execution = await functions.createExecution(
      APPWRITE_FUNCTION_VERIFY_PASSCODE_ID,
      payload,
      false
    );

    let parsed = {};
    try {
      parsed =
        execution.responseBody && execution.responseBody.trim().length > 0
          ? JSON.parse(execution.responseBody)
          : {};
    } catch (e) {
      // keep parsed as {} if parsing fails
      parsed = {};
    }

    // Prefer the function's own success flag. Fall back to HTTP 200.
    const isSuccess =
      typeof parsed.success !== "undefined"
        ? parsed.success === true
        : execution.responseStatusCode === 200;

    return {
      success: isSuccess,
      data: parsed,
    };
  } catch (error) {
    return {
      success: false,
      data: {
        error: error.message || "Function execution crashed.",
      },
    };
  }
};
