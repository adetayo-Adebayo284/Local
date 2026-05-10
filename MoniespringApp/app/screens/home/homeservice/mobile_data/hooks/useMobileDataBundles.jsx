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
 * useMobileDataBundles(operatorId, isCashback = true)
 * - Returns { bundles: { operatorName, <Category1>: [...], <Category2>: [...] }, loading }
 * - Ensures every item has `.category` (keeps existing, otherwise infers from `day`).
 */
export const useMobileDataBundles = (operatorId, isCashback = true) => {
  const [bundlesObj, setBundlesObj] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const stripMeta = (obj) => {
      const copy = { ...(obj || {}) };
      [
        "$id",
        "$collectionId",
        "$databaseId",
        "$createdAt",
        "$updatedAt",
      ].forEach((k) => delete copy[k]);
      return copy;
    };

    const inferCategoryFromDay = (day) => {
      const dayStr = String(day ?? "").toLowerCase();
      if (
        dayStr.includes("daily") ||
        dayStr.includes("1 day") ||
        /^\s*1\b/.test(dayStr)
      )
        return "Daily";
      if (dayStr.includes("7") || dayStr.includes("week")) return "Weekly";
      if (dayStr.includes("30") || dayStr.includes("month")) return "Monthly";
      return "Other";
    };

    // Replace the current normalizeItem with this:

    const normalizeItem = (rawItem) => {
      const item = { ...(rawItem || {}) };

      // numeric amount + springcash
      const rawValue = Number(item.amount ?? item.value ?? 0);
      const spring = isCashback ? calculateSpringCash(rawValue) : null;
      item.amount = rawValue;
      item.rawValue = rawValue;
      item.price = rawValue;
      item.springcash = spring;
      item.cashback =
        item.cashback ??
        (spring !== null ? `₦${spring} Springcash` : undefined);

      // LABEL & modal behaviour
      item.labelIcon =
        typeof item.labelIcon === "boolean"
          ? item.labelIcon
          : Boolean(item.title || item.description || item.label);
      item.label = item.label ?? (item.labelIcon ? "+Info" : null);

      // normalize size casing and build volumeSize e.g. "500 MB" or "1 GB"
      if (typeof item.size === "string") item.size = item.size.toUpperCase();
      const volume = item.volume ?? "";
      const sizeStr = item.size ? ` ${item.size}` : "";
      const volumeSize = `${volume}${sizeStr}`.trim(); // "500 MB" or "1 GB" or "500"

      // --- ensure category exists BEFORE we compute fallback title ---
      if (!item.category) {
        // inferCategoryFromDay function already exists in your file
        item.category = inferCategoryFromDay(item.day);
      }

      // Now set title fallback using category/day and volumeSize:
      // Prefer explicit title/plan, otherwise build smart title:
      if (!item.title && !item.description) {
        // If day contains a numeric (e.g. "2 Days"), prefer that exact label: "2 Day(s) Plan"
        const dayText = String(item.day ?? "").trim();
        const m = dayText.match(
          /^(\d+)\s*(day|days|week|weeks|month|months)?/i
        );
        if (m) {
          const n = Number(m[1]);
          const unit = (m[2] || "").toLowerCase();
          if (unit.includes("day")) {
            const dayLabel = n === 1 ? "Daily" : `${n} Day${n > 1 ? "s" : ""}`;
            item.title = volumeSize
              ? `${volumeSize} ${dayLabel} Plan`
              : `${dayLabel} Plan`;
          } else if (unit.includes("week")) {
            item.title = volumeSize
              ? `${volumeSize} Weekly Plan`
              : `Weekly Plan`;
          } else if (unit.includes("month")) {
            item.title = volumeSize
              ? `${volumeSize} Monthly Plan`
              : `Monthly Plan`;
          } else {
            // fallback to using category if present
            item.title =
              volumeSize && item.category
                ? `${volumeSize} ${item.category} Plan`
                : volumeSize || undefined;
          }
        } else {
          // no numeric day found - use category (Daily/Weekly/Monthly/Best Deals/Promos/Other...)
          item.title =
            volumeSize && item.category
              ? `${volumeSize} ${item.category} Plan`
              : volumeSize || undefined;
        }
      }

      // ensure description exists (keep existing or null)
      item.description = item.description ?? null;

      return item;
    };

    const groupByCategory = (itemsArray, operatorName) => {
      const grouped = itemsArray.reduce((acc, it) => {
        const cat = it.category || "Other";
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(it);
        return acc;
      }, {});
      grouped.operatorName = operatorName;
      return grouped;
    };

    const getBundles = async () => {
      try {
        setLoading(true);
        // small UI delay to reduce flicker
        await new Promise((r) => setTimeout(r, 120));

        // NOTE: your Appwrite documents already have operatorName (as you said)
        const queryField = "operatorName"; // keep as operatorName
        const operatorValue = operatorMap[operatorId] || operatorId;

        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_MOBILE_DATA_BUNDLES_COLLECTION_ID,
          [Query.equal(queryField, operatorValue)]
        );

        if (!res?.documents || res.documents.length === 0) {
          if (mounted) {
            setBundlesObj({});
            setLoading(false);
          }
          return;
        }

        // you said you store bundles as an array inside the document (good)
        // handle both array or stringified array
        const doc = res.documents[0];
        let rawData = [];

        if (Array.isArray(doc.bundles)) {
          rawData = doc.bundles;
        } else if (typeof doc.bundles === "string") {
          try {
            rawData = JSON.parse(doc.bundles || "[]");
            if (!Array.isArray(rawData)) rawData = [];
          } catch (err) {
            Alert.alert("Error parsing bundles", err.message || String(err));
            rawData = [];
          }
        } else {
          // If bundles is missing but the doc itself might be a single plan object
          const possible = stripMeta(doc);
          if (
            possible.day ||
            possible.amount ||
            possible.price ||
            possible.volume ||
            possible.id
          ) {
            rawData = [possible];
          } else {
            rawData = [];
          }
        }

        // Normalize each item: ensure category, amounts, labels etc.
        const normalized = (rawData || []).map((r) => normalizeItem(r));

        // Group by category so UI tabs = category keys
        const operatorName =
          doc.operatorName ||
          doc.operator ||
          operatorMap[operatorId] ||
          operatorId;
        const grouped = groupByCategory(normalized, operatorName);

        if (mounted) setBundlesObj(grouped);
      } catch (err) {
        Alert.alert("Error fetching bundles", err.message || String(err));
        if (mounted) setBundlesObj({});
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (operatorId) {
      getBundles();
    } else {
      setBundlesObj({});
      setLoading(false);
    }

    return () => {
      mounted = false;
    };
  }, [operatorId, isCashback]);

  return { bundles: bundlesObj, loading };
};

export const normalizeProvider = (providerRaw) => ({
  name:
    providerRaw?.name ??
    providerRaw?.providerName ??
    providerRaw?.label ??
    (typeof providerRaw === "string" ? providerRaw : null),
  icon: providerRaw?.src ?? providerRaw?.icon ?? null,
});
