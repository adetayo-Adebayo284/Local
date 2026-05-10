// ./components/hooks/useRecomData.js
import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { databases } from "../../../../../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_RECOMBUNDLES_COLLECTION_ID,
} from "@env";
import { Query } from "appwrite";

const META_KEYS = [
  "$id",
  "$collectionId",
  "$databaseId",
  "$createdAt",
  "$updatedAt",
  "$permissions",
  "$sequence",
];

function stripMeta(obj = {}) {
  const copy = { ...obj };
  META_KEYS.forEach((k) => delete copy[k]);
  return copy;
}

function parseBundlesField(field, row) {
  if (Array.isArray(field)) return field;
  if (typeof field === "string") {
    try {
      const parsed = JSON.parse(field || "{}");
      if (Array.isArray(parsed)) return parsed;
      if (parsed && Array.isArray(parsed.bundles)) return parsed.bundles;
      return [];
    } catch (e) {
      return [];
    }
  }
  // if bundles missing but row looks like a single plan, return [rowWithoutMeta]
  const candidate = stripMeta(row);
  if (
    candidate &&
    (candidate.id ||
      candidate.price ||
      candidate.amount ||
      candidate.day ||
      candidate.title)
  ) {
    return [candidate];
  }
  return [];
}

function normalizeRecomItems(arr = []) {
  return arr.map((b, idx) => {
    const item =
      typeof b === "object" && b !== null
        ? { ...b }
        : { title: String(b ?? ""), quota: "", duration: "" };
    item.id =
      item.id === undefined || item.id === null || item.id === ""
        ? String(idx)
        : String(item.id);
    if (item.quota === undefined && item.volume !== undefined) {
      item.quota = String(item.volume) + (item.size ? `${item.size}` : "");
    }
    if (item.duration === undefined && item.day !== undefined) {
      item.duration = String(item.day);
    }
    return item;
  });
}

export default function useRecomData(operatorName = "MTN", debug = false) {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchBundles = async () => {
      if (mounted) setLoading(true);
      setError(null);

      const op =
        typeof operatorName === "string" ? operatorName.trim() : operatorName;
      if (!op) {
        if (mounted) setBundles([]);
        setLoading(false);
        return;
      }

      try {
        // try query, fallback to list all
        let res = null;
        try {
          res = await databases.listDocuments(
            APPWRITE_DATABASE_ID,
            APPWRITE_RECOMBUNDLES_COLLECTION_ID,
            [Query.equal("operatorName", op)]
          );
        } catch (qErr) {
          // swallow query error and fall back to list
        }

        if (!res || !res.documents || res.documents.length === 0) {
          res = await databases.listDocuments(
            APPWRITE_DATABASE_ID,
            APPWRITE_RECOMBUNDLES_COLLECTION_ID
          );
        }

        const row = res?.documents?.[0] ?? null;
        if (!row) {
          if (mounted) setBundles([]);
          return;
        }

        const rawBundles = parseBundlesField(row.bundles, row);
        const normalized = normalizeRecomItems(rawBundles);

        if (mounted) {
          setBundles(normalized);
          setError(null);
        }
      } catch (err) {
        if (mounted) setError(err);

        const msg = String(err?.message ?? err).toLowerCase();
        if (!msg.includes("not found") && !msg.includes("could not be found")) {
          // only show user alert for unexpected errors
          Alert.alert("Error", "Unable to fetch recommended bundles");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchBundles();
    return () => {
      mounted = false;
    };
  }, [operatorName]);

  return { bundles, loading, error };
}
