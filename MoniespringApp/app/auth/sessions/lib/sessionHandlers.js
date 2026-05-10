import {
  navigationRef,
  resetRoot,
} from "../../../navigation/NavigationService";
import {
  showSessionModal,
  setHideSessionModal,
} from "../context/SessionModalController";

/**
 * createSessionInvalidationHandler
 * - Accepts:
 *    - logoutFn: async zero-arg function that performs app logout/cleanup (optional)
 *    - showAlert: boolean (default true)
 *    - splashRoute: object route to reset to (default SplashScreen->Tabs)
 *
 * Returns: async function(newSessionId, meta) to pass to useSessionWatcher
 */

/**
 * createSessionInvalidationHandler
 * - Accepts:
 *    - logoutFn: async zero-arg function that performs app logout/cleanup (optional)
 *    - showAlert: boolean (default true)
 *    - splashRoute: object route to reset to (default SplashScreen->Tabs)
 *
 * Returns: async function(newSessionId, meta) to pass to useSessionWatcher
 */
export function createSessionInvalidationHandler({
  logoutFn = null,
  showAlert = true,
  splashRoute = { name: "SplashScreen", params: { nextRoute: "Tabs" } },
} = {}) {
  return async function handleInvalidation(newSessionId, meta = {}) {
    try {
      const doc = meta?.doc || {};
      const manufacturer = doc.manufacturer ? capitalize(doc.manufacturer) : "";
      const model = doc.modelName || "";
      const deviceName = doc.deviceName || "";
      const deviceLabel = `${manufacturer} ${
        deviceName || model || "Unknown device"
      }`.trim();
      const timestamp = formatReadableDate(doc.$updatedAt || doc.$createdAt);

      // === 1️⃣ Immediately perform logout + root reset ===
      if (typeof logoutFn === "function") {
        try {
          await logoutFn();
        } catch (e) {
          console.warn("[sessionHandlers] logoutFn threw:", e?.message || e);
        }
      }

      try {
        if (navigationRef?.isReady && navigationRef.isReady()) {
          resetRoot([splashRoute]);
        } else {
          setTimeout(() => {
            try {
              if (navigationRef?.isReady && navigationRef.isReady()) {
                resetRoot([splashRoute]);
              }
            } catch {}
          }, 1);
        }
      } catch (e) {
        console.warn("[sessionHandlers] resetRoot failed:", e?.message || e);
      }

      // === 2️ Then show modal (stays over splash screen) ===
      if (showAlert) {
        const content = `We noticed a new sign-in to your account from ${deviceLabel} on ${timestamp}. If this wasn’t you, please secure your account immediately.`;

        showSessionModal({
          title: "New login detected",
          deviceLabel,
          timestamp,
          content,
          actionText: "Continue",
          onPress: async () => {
            // just close then navigate to Login (no reset)
            setHideSessionModal();
            await new Promise((r) => setTimeout(r, 200));
            try {
              if (navigationRef?.isReady && navigationRef.isReady()) {
                navigationRef.navigate("Login");
              }
            } catch (e) {
              console.warn("[sessionHandlers] navigate Login failed:", e);
            }
          },
        });
      }
    } catch (outerErr) {
      console.error(
        "[sessionHandlers] failure:",
        outerErr?.message || outerErr
      );
    }
  };
}

// Helpers
function formatReadableDate(isoString) {
  if (!isoString) return "Unknown time";
  try {
    const utcDate = new Date(isoString);
    const localDate = new Date(
      utcDate.getTime() + utcDate.getTimezoneOffset() * 60000 * -1
    );

    const now = new Date();
    const isToday = localDate.toDateString() === now.toDateString();

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = localDate.toDateString() === yesterday.toDateString();

    const time = localDate.toLocaleTimeString("en-NG", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      // removed timeZoneName
    });

    if (isToday) return `Today at ${time}`;
    if (isYesterday) return `Yesterday at ${time}`;

    return localDate.toLocaleString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      // removed timeZoneName
    });
  } catch {
    return isoString;
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
