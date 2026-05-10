import { storage } from "../../lib/appwrite"; 
import axios from "axios";

const BUCKET_ID = "67ffd7e40014d931ed0d";
const FILE_ID = "685d7e340005bc7823e2";
export const fetchProfileItems = async () => {
  try {
    const fileUrl = storage.getFileView(BUCKET_ID, FILE_ID);
    const response = await axios.get(fileUrl);
    return response.data;
  } catch (error) {
    return [];
  }
};
