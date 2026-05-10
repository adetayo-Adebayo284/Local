import { databases } from "../../lib/appwrite";
import { Query } from "appwrite";
import { APPWRITE_DATABASE_ID, APPWRITE_WALLETS_COLLECTION_ID } from "@env";

export const FetchUserWallet = async (userId) => {
  try {
    const response = await databases.listDocuments(
      APPWRITE_DATABASE_ID,
      APPWRITE_WALLETS_COLLECTION_ID,
      [Query.equal("userId", userId)]
    );

    if (response.total === 0) {
      console.warn("⚠️ No wallet found for this user.");
      return null;
    }

    const userWallet = response.documents[0];
    console.log("✅ User wallet fetched:", userWallet);
    return userWallet;
  } catch (error) {
    console.error("❌ Failed to fetch user wallet:", error);
    return null;
  }
};
