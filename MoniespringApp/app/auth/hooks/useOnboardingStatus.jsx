import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function useOnboardingStatus() {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const value = await AsyncStorage.getItem("has_viewed_onboarding");
      setHasSeenOnboarding(value === "true");
      setLoading(false);
    })();
  }, []);

  return { hasSeenOnboarding, loading };
}
