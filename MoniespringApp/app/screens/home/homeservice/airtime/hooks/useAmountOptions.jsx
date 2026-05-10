import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { databases } from "../../../../../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_AIRTIMEBUNDLES_COLLECTION_ID,
} from "@env";
import { Query } from "appwrite";
import { calculateSpringCash } from "../../../../../components/amountbox/utils/PhoneUtils";

const operatorMap = {
  AIR: "Airtel",
  ETI: "9mobile",
  MTN: "MTN",
  GLO: "GLO",
};

export const useAmountOptions = (operatorId, isCashback = true) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getBundles = async () => {
      try {
        await new Promise((r) => setTimeout(r, 200));

        const res = await databases.listDocuments(
          APPWRITE_DATABASE_ID,
          APPWRITE_AIRTIMEBUNDLES_COLLECTION_ID,
          [Query.equal("operatorName", operatorMap[operatorId] || operatorId)]
        );

        let bundles = [];

        if (
          res?.documents &&
          Array.isArray(res.documents) &&
          res.documents.length > 0
        ) {
          const doc = res.documents[0];

          try {
            const packages = Array.isArray(doc.packages)
              ? doc.packages
              : JSON.parse(doc.packages ?? "[]");

            bundles = packages.map((pkg) => {
              const rawValue = Number(pkg?.value ?? 0);

              return {
                amount: rawValue.toLocaleString(),
                springcash: isCashback ? calculateSpringCash(rawValue) : null,
                rawValue,
              };
            });
          } catch (parseErr) {
            Alert.alert(
              "Error parsing packages",
              parseErr.message || String(parseErr)
            );
          }
        }

        setOptions(bundles);
      } catch (err) {
        setOptions([]);
        Alert.alert("Error fetching bundles", err.message || String(err));
      } finally {
        setLoading(false);
      }
    };

    if (operatorId) getBundles();
  }, [operatorId, isCashback]);

  return { options, loading };
};

