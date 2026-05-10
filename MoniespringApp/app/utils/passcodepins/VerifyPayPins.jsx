import { databases } from "../../lib/appwrite";
import bcrypt from "bcryptjs";

/**
 * Verifies a user-entered PIN against the hashed PIN in Appwrite.
 * @param {string} enteredPin - The PIN entered by the user.
 * @param {string} userDocId - The Appwrite document ID for the user.
 * @returns {Promise<"match" | "no_pin" | "invalid" | "error">}
 */
export const verifyPaymentPin = async (enteredPin, userDocId) => {
  try {
    if (!userDocId) return "error";

    const userDoc = await databases.getDocument(
      process.env.APPWRITE_DATABASE_ID,
      process.env.APPWRITE_USERS_COLLECTION_ID,
      userDocId
    );

    const hashedPin = userDoc?.userPaymentPin;
    if (!hashedPin) return "no_pin";

    const match = await bcrypt.compare(enteredPin, hashedPin);
    return match ? "match" : "invalid";
  } catch (err) {
    console.error("verifyPaymentPin error:", err.message);
    return "error";
  }
};
