// services/hooks/useMobileDataBundles.js
import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { databases } from "../../../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_MOBILE_DATA_BUNDLES_COLLECTION_ID,
} from "@env";
import { Query } from "appwrite";
import { calculateSpringCash } from "../../../../../components/amountbox/utils/PhoneUtils";

const operatorMap = {
  AIR: "Airtel",
  ETI: "9mobile",
  MTN: "MTN",
  GLO: "GLO",
};

/**
 * Fetch mobile-data bundles for an operator and return an object shaped like:
 * {
 *   operatorName: "MTN",
 *   Daily: [...],
 *   Weekly: [...],
 *   Monthly: [...],
 *   Other: [...]
 * }
 *
 * Each item is preserved and augmented with `springcash` (numeric) and `price`/`amount` normalized.
 */
export const useMobileDataBundles = (operatorId, isCashback = true) => {
  const [bundlesObj, setBundlesObj] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getBundles = async () => {
      try {
        // small delay to mimic airtime hook behaviour / UI flicker prevention
        await new Promise((r) => setTimeout(r, 200));

        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_MOBILE_DATA_BUNDLES_COLLECTION_ID,
          [Query.equal("operatorName", operatorMap[operatorId] || operatorId)]
        );

        if (!res?.documents || res.documents.length === 0) {
          setBundlesObj({});
          return;
        }

        const doc = res.documents[0];

        // `doc.bundles` might already be an array (you pasted JSON array) or a string (Console saved as string).
        let rawData = [];
        if (Array.isArray(doc.bundles)) {
          rawData = doc.bundles;
        } else {
          try {
            rawData = JSON.parse(doc.bundles ?? "[]");
          } catch (parseErr) {
            // if parsing fails, show alert and bail out
            Alert.alert(
              "Error parsing bundles",
              parseErr.message || String(parseErr)
            );
            setBundlesObj({});
            return;
          }
        }

        // If the stored structure is already an object with categories (e.g. { "Daily": [...], "Weekly": [...] })
        if (!Array.isArray(rawData) && typeof rawData === "object") {
          // ensure operatorName exists on returned object
          const result = {
            ...(rawData || {}),
            operatorName:
              doc.operatorName || operatorMap[operatorId] || operatorId,
          };
          setBundlesObj(result);
          return;
        }

        // rawData is an array of bundle items -> group into categories for tabs
        const grouped = {};

        const pickCategory = (item) => {
          // prefer explicit category if provided
          if (item.category) return item.category;

          const dayStr = String(item.day ?? "").toLowerCase();

          if (
            dayStr.includes("daily") ||
            dayStr.includes("1 day") ||
            /^\s*1\b/.test(dayStr)
          )
            return "Daily";
          if (dayStr.includes("7") || dayStr.includes("week")) return "Weekly";
          if (dayStr.includes("30") || dayStr.includes("month"))
            return "Monthly";
          // fallback to "Other"
          return "Other";
        };

        // inside your rawData.forEach((rawItem) => { ... })
        rawData.forEach((rawItem) => {
          const item = { ...(rawItem || {}) };

          // Normalize numeric amount (supports `amount` or `value`)
          const rawValue = Number(item.amount ?? item.value ?? 0);

          // compute springcash (numeric) and display string if missing
          const spring = isCashback ? calculateSpringCash(rawValue) : null;

          // normalize fields used by UI
          item.amount = item.amount ?? item.value ?? rawValue;
          item.rawValue = rawValue;
          item.price = item.price ?? (rawValue ? `₦${rawValue}` : undefined);
          item.springcash = spring; // numeric for calculations
          item.cashback =
            item.cashback ??
            (spring !== null ? `₦${spring} Springcash` : undefined);

          // LABEL & MODAL behaviour:
          // - labelIcon must be boolean (controls visibility of the small label icon)
          // - if not explicitly set, derive it: show icon if we have title/description/label
          item.labelIcon =
            typeof item.labelIcon === "boolean"
              ? item.labelIcon
              : Boolean(item.title || item.description || item.label);

          // label shown on the card (optional)
          item.label = item.label ?? (item.labelIcon ? "+Info" : null);

          // Ensure title/description exist (UI expects them when labelIcon true)
          // Provide sensible fallbacks when missing
          item.title =
            item.title ??
            item.plan ??
            (item.volume
              ? `${item.volume}${item.size ? item.size : ""} Plan`
              : undefined);

          item.description = item.description ?? null;

          // Normalize size casing (optional, for consistent UI)
          if (typeof item.size === "string") {
            item.size = item.size.toUpperCase();
          }

          // attach to category group later
          const cat = pickCategory(item);
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push(item);
        });

        // attach operatorName for convenience
        grouped.operatorName =
          doc.operatorName || operatorMap[operatorId] || operatorId;

        setBundlesObj(grouped);
      } catch (err) {
        Alert.alert("Error fetching bundles", err.message || String(err));
        setBundlesObj({});
      } finally {
        setLoading(false);
      }
    };

    if (operatorId) getBundles();
    else {
      setBundlesObj({});
      setLoading(false);
    }
  }, [operatorId, isCashback]);

  return { bundles: bundlesObj, loading };
};
