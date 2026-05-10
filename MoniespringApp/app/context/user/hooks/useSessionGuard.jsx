// hooks/useSessionGuard.js
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../usercontext/UserContext";
import { checkSessions } from "../../../auth/sessions/lib/sessionService";

export function useSessionGuard() {
  const { user, session } = useUser();
  const navigation = useNavigation();

  // Quick local check
  const isUserSessionActive = Boolean(session?.isActive && user);

  // Optional deeper verification (server-side)
  const verifyUserSession = async () => {
    try {
      if (!user?.$id) return false;
      const { result } = await checkSessions({ userId: user.$id });
      return Boolean(result?.success && result?.isActive);
    } catch (err) {
      console.warn("[verifyUserSession] failed:", err?.message);
      return false;
    }
  };

  // Guarded action wrapper
  const requireUserSession = async (action) => {
    try {
      const valid = isUserSessionActive || (await verifyUserSession());
      if (valid) {
        typeof action === "function" && action();
      } else {
        navigation.navigate("Login");
      }
    } catch (err) {
      console.warn("[requireUserSession] failed:", err?.message);
      navigation.navigate("Login");
    }
  };

  return {
    isUserSessionActive,
    verifyUserSession,
    requireUserSession,
  };
}
