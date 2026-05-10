import { APPWRITE_DATABASE_ID, USER_FEEDBACK_RATING } from "@env";
import {  ID } from "appwrite";

import { databases,  } from "../../../../lib/appwrite";

export async function submitFeedback({
  userId,
  rating,
  type,
  description,
  attachments = [],
}) {
  try {
    const result = await databases.createDocument(
      APPWRITE_DATABASE_ID,
      USER_FEEDBACK_RATING,
      ID.unique(),
      { userId, rating, type, description, attachments }
    );
    return { success: true, data: result };
  } catch (err) {
    console.error("❌ Feedback submit error:", err);
    return { success: false, error: err };
  }
}
