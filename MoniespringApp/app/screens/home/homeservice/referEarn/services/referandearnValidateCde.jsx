import { Client, Databases, Query } from "appwrite";
import {
  APPWRITE_PROJECT_ID,
  APPWRITE_DATABASE_ID,
  APPWRITE_USERS_COLLECTION_ID,
} from "@env";

const client = new Client().setProject(APPWRITE_PROJECT_ID);

const databases = new Databases(client);

export const referandearnValidateCde = async (code) => {
  try {
    const res = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      [Query.equal("userUniqueRefCode", code), Query.limit(1)]
    );

    if (res.documents.length > 0) {
      const doc = res.documents[0];
      return { doc }; // doc.$id = the referrer’s Appwrite document id
    }
    return { doc: null };
  } catch (error) {
    console.error("Referral validation failed:", error);
    throw error;
  }
};
