import { useState, useEffect, useRef } from "react";
import { useIsFocused } from "@react-navigation/native";

const USSD_JSON_URL =
  "https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/6829180c00094d2f9c52/view?project=67ffd77c0006f3f6290a&mode=admin";

export const useUssdData = (minLoaderTime = 1000) => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();
  const lastRequest = useRef(0);

  useEffect(() => {
    if (!isFocused) return;

    const loadUssdData = async () => {
      setLoading(true);
      const start = Date.now();

      try {
        const res = await fetch(USSD_JSON_URL);
        const json = await res.json();
        setProviders(json.providers);
      } catch (err) {
        console.error("Failed to fetch USSD data:", err);
      } finally {
        const elapsed = Date.now() - start;
        const waitFor = Math.max(0, minLoaderTime - elapsed);
        await new Promise((r) => setTimeout(r, waitFor));
        setLoading(false);
        lastRequest.current = Date.now();
      }
    };

    loadUssdData();
  }, [isFocused, minLoaderTime]);

  return { providers, loading, lastRequest: lastRequest.current };
};
