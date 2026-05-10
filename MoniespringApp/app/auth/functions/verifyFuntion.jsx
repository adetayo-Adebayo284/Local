import { functions } from "../../lib/appwrite";
import { VERIFY_PHONE_EMAIL_FUNCTION_ID } from "@env";

const FUNCTION_ID = VERIFY_PHONE_EMAIL_FUNCTION_ID;

/* VERIFY PHONE AND SEND OTP */

export const verifyPhoneAndSendOtp = async (
  phone,
  { mode = "register", devMode = false } = {}
) => {
  try {
    const normalized = (phone || "").toString().trim();
    const payload = JSON.stringify({
      action: "sendOtp",
      phone: normalized,
      mode,
      devMode,
    });

    const execution = await functions.createExecution(FUNCTION_ID, payload);
    return JSON.parse(execution.responseBody || "{}");
  } catch (err) {
    console.error("verifyPhoneAndSendOtp error:", err);
    return {
      success: false,
      message:
        "Something went wrong while verifying phone number. Please check your internet connection and try again.",
    };
  }
};

/* VERIFY OTP FOR PHONE */

export const verifyNumOtpCode = async (
  phone,
  otp,
  { mode = "register" } = {}
) => {
  try {
    // normalize to digits-only and strip leading zeros to match server normalization
    const normalizedPhone = (phone || "")
      .toString()
      .replace(/\D/g, "")
      .replace(/^0+/, "");
    const normalizedOtp = (otp || "").toString().trim();

    const payload = JSON.stringify({
      action: "verifyOtp",
      identifier: normalizedPhone, // server will accept identifier or phone
      otp: normalizedOtp,
      mode,
    });

    const execution = await functions.createExecution(FUNCTION_ID, payload);
    // execution.responseBody is a string; parse defensively
    const parsed =
      execution && execution.responseBody
        ? JSON.parse(execution.responseBody)
        : {};
    return parsed;
  } catch (err) {
    console.error("verifyNumOtpCode error:", err);
    return { success: false, message: "Failed to verify OTP" };
  }
};

// export const verifyEmailAndSendOtp = async (
//   email,
//   { mode = "register", devMode = false } = {}
// ) => {
//   try {
//     const normalized = (email || "").toString().trim();
//     const payload = JSON.stringify({
//       action: "sendOtp",
//       // Use 'email' or 'identifier' — server accepts email or identifier. Also set explicit type
//       email: normalized,
//       type: "email",
//       mode,
//       devMode,
//     });

//     const execution = await functions.createExecution(FUNCTION_ID, payload);
//     return JSON.parse(execution.responseBody || "{}");
//   } catch (err) {
//     console.error("verifyEmailAndSendOtp error:", err);
//     return {
//       success: false,
//       message:
//         "Something went wrong while verifying email. Please check your connection and try again.",
//     };
//   }
// };

// verifyFunction.js (client)
export const verifyEmailAndSendOtp = async (
  email,
  { mode = "register", devMode = false, userId = null } = {}
) => {
  try {
    const normalized = (email || "").toString().trim();
    const payload = JSON.stringify({
      action: "sendOtp",
      email: normalized,
      type: "email",
      mode,
      devMode,
      // optional userId for server checks (will be ignored if null)
      userId,
    });

    const execution = await functions.createExecution(FUNCTION_ID, payload);
    return JSON.parse(execution.responseBody || "{}");
  } catch (err) {
    console.error("verifyEmailAndSendOtp error:", err);
    return {
      success: false,
      message:
        "Something went wrong while verifying email. Please check your connection and try again.",
    };
  }
};

/* VERIFY OTP FOR EMAIL */
export const verifyEmailOtpCode = async (
  email,
  otp,
  { mode = "register" } = {}
) => {
  try {
    const normalizedEmail = (email || "").toString().trim();
    const normalizedOtp = (otp || "").toString().trim();

    const payload = JSON.stringify({
      action: "verifyOtp",
      email: normalizedEmail,
      type: "email",
      otp: normalizedOtp,
      mode,
    });

    const execution = await functions.createExecution(FUNCTION_ID, payload);
    return JSON.parse(execution.responseBody || "{}");
  } catch (err) {
    console.error("verifyEmailOtpCode error:", err);
    return { success: false, message: "Failed to verify OTP" };
  }
};
