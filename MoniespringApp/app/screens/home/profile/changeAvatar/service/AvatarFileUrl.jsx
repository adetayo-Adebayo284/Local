import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID } from "@env";

export const BUCKET_ID = "67ffd7e40014d931ed0d";


export const AvatarFileViewUrl = (fileId) => {
  if (!fileId) return "";
  const host = APPWRITE_ENDPOINT.replace(/\/v1$/, "");
  return `${host}/v1/storage/buckets/${BUCKET_ID}/files/${fileId}/view?project=${APPWRITE_PROJECT_ID}&mode=admin`;
};

// Optional: also export as default if you want flexibility
export default AvatarFileViewUrl;
