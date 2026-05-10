import { account, functions } from "../../../lib/appwrite";
import * as SecureStore from "expo-secure-store";
import { APPWRITE_FUNCTION_CREATE_PINS_ID } from "@env";

export const setUserPin = async (pin, type, userDocId, setUser) => {
  const resolvedUserDocId = userDocId;
  if (!resolvedUserDocId) return false;

  try {
    // 1) call cloud function to set passcode (server updates user doc + server-side Appwrite password)
    const payload = JSON.stringify({ pin, userDocId: resolvedUserDocId, type });
    console.log("📨 [setUserPin] Payload:", payload);

    const result = await functions.createExecution(
      APPWRITE_FUNCTION_CREATE_PINS_ID,
      payload,
      false
    );

    console.log("🧭 [setUserPin] Function response raw:", result.responseBody);
    const response = JSON.parse(result.responseBody);

    if (!response || !response.success) {
      console.error(
        "❌ [setUserPin] Cloud function failed or returned success=false",
        response
      );
      throw new Error("Failed to update " + type);
    }

    // 2) Local SecureStore and local context updates (non-fatal)
    const passKey = `user_pin_${resolvedUserDocId}`;
    const paymentKey = `user_payment_pin_${resolvedUserDocId}`;
    const biometricFlagKey = `biometric_enabled_${resolvedUserDocId}`;

    if (type === "payment") {
      try {
        console.log("💳 [setUserPin] Storing payment PIN locally...");
        await SecureStore.setItemAsync(paymentKey, String(pin));
        setUser?.((prev) => ({ ...prev, hasPaymentPin: true }));
        await SecureStore.setItemAsync("hasPaymentPin", "true");
      } catch (e) {
        console.warn(
          "[setUserPin] failed to store payment PIN locally (non-fatal):",
          e
        );
      }
    } else if (type === "passcode") {
      try {
        console.log(
          "🧽 [setUserPin] Clearing passcode & biometric flags locally..."
        );
        await SecureStore.deleteItemAsync(passKey);
        await SecureStore.deleteItemAsync(biometricFlagKey);
      } catch (e) {
        console.warn(
          "⚠️ [setUserPin] Failed to clear SecureStore keys (non-fatal):",
          e
        );
      }
      // update local context state to reflect that passcodeHash is now server-managed/cleared
      try {
        setUser?.((prev) => ({ ...(prev || {}), passcodeHash: null }));
      } catch (e) {
        console.warn("[setUserPin] setUser update failed (non-fatal):", e);
      }
    }
    // 3) Try to refresh or sync client session *but don't fail if it errors*.
    // Server already updated the Appwrite password; client-side session creation
    // is optional. If a session is active Appwrite will reject creating a new session.
    try {
      const currentUser = await account.get().catch(() => null);
      const plainPhoneRaw =
        currentUser?.prefs?.mobile || currentUser?.phone || "";
      const plainDigits = String(plainPhoneRaw || "").replace(/\D/g, "");

      // Normalize to canonical "234..." like server
      let appwritePhone = plainDigits;
      if (appwritePhone.length === 11 && appwritePhone.startsWith("0")) {
        appwritePhone = `234${appwritePhone.slice(1)}`;
      } else if (appwritePhone.length === 10) {
        appwritePhone = `234${appwritePhone}`;
      } else if (
        appwritePhone.length === 13 &&
        appwritePhone.startsWith("234")
      ) {
        // already fine
      } else {
        // keep the digits fallback but log
        console.warn(
          "[setUserPin] unexpected phone format; using digits fallback:",
          plainDigits
        );
      }

      const email = currentUser?.email;
      if (!email) {
        // no authenticated session present to sync — that's fine, server updated password already
        console.warn(
          "[setUserPin] no client email (no active session) — skipping client session sync"
        );
      } else {
        const newGeneratedPassword = `${appwritePhone}-${pin}`;
        console.log(
          "📞 [setUserPin] appwritePhone:",
          appwritePhone,
          "email:",
          email
        );
        // Attempt to create session; ignore "session active" error
        try {
          console.log(
            "🆕 [setUserPin] Attempting client-side createEmailPasswordSession (non-fatal)..."
          );
          await account.createEmailPasswordSession(email, newGeneratedPassword);
          console.log(
            "✅ [setUserPin] client session created with new password"
          );
        } catch (createErr) {
          // If there's already an active session, Appwrite forbids new session creation — that's expected.
          const msg = createErr?.message || "";
          if (
            msg.includes("prohibited when a session is active") ||
            msg.includes("Session already")
          ) {
            console.warn(
              "[setUserPin] createEmailPasswordSession blocked: active session exists — OK to skip"
            );
          } else if (
            createErr?.code === 401 ||
            msg.includes("missing scopes")
          ) {
            console.warn(
              "⚠️ [setUserPin] createEmailPasswordSession failed due to permissions/guest role — skipping client sync"
            );
          } else {
            // For other errors, log but continue
            console.warn(
              "[setUserPin] createEmailPasswordSession failed (non-fatal):",
              createErr
            );
          }
        }
      }
    } catch (syncErr) {
      console.warn(
        "[setUserPin] client session sync attempt errored (non-fatal):",
        syncErr?.message || syncErr
      );
    }

    console.log("✅ [setUserPin] Finished successfully (server updated OK)");
    return true;
  } catch (err) {
    // If cloud function or any fatal part failed, log and return false
    console.error("❌ [setUserPin] Fatal error:", err?.message || err);
    return false;
  }
};
