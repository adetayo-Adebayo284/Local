// uploadToAppwrite_client_fixed.js
import * as FileSystem from "expo-file-system";
import { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID } from "@env";
import { BUCKET_ID } from "./AvatarFileUrl";

/**
 * Upload localUri -> Appwrite Storage using session auth.
 * Returns { ok: true, uri, fileId } or { ok: false, error }
 */
export default async function uploadToAppwrite(localUri) {
  try {
    if (!localUri) throw new Error("No local URI provided");

    const host = APPWRITE_ENDPOINT.replace(/\/v1$/, "");
    const url = `${host}/v1/storage/buckets/${BUCKET_ID}/files`;

    const fileId = `f${Date.now()}`.slice(0, 36);
    const rawName = (localUri.split("/").pop() || "avatar.jpg").split("?")[0];
    const ext = (rawName.split(".").pop() || "jpg").toLowerCase();
    const mimeType =
      ext === "png" ? "image/png" : ext === "gif" ? "image/gif" : "image/jpeg";
    const name = `avatar-${Date.now()}.${ext}`;

    // primary attempt: FormData with RN file object
    const form = new FormData();
    form.append("fileId", fileId);
    form.append("file", { uri: localUri, name, type: mimeType });

    const headers = { "X-Appwrite-Project": APPWRITE_PROJECT_ID };

    let res = null;
    try {
      res = await fetch(url, {
        method: "POST",
        headers,
        body: form,
        credentials: "include",
      });
    } catch (e) {
      res = null;
    }

    async function parseResponse(r) {
      if (!r) return null;
      const text = await r.text().catch(() => null);
      try {
        return text ? JSON.parse(text) : null;
      } catch {
        return text;
      }
    }

    if (res && res.ok) {
      const json = await parseResponse(res);
      const createdFileId =
        (json && (json.$id || json.id || json.$uid)) || fileId;
      const viewUrl = `${host}/v1/storage/buckets/${BUCKET_ID}/files/${createdFileId}/view?project=${APPWRITE_PROJECT_ID}`;
      return { ok: true, uri: viewUrl, fileId: createdFileId };
    }

    // Fallback: convert localUri -> blob (fetch->blob or FileSystem base64)
    let blob = null;
    try {
      const fetchResp = await fetch(localUri);
      if (fetchResp && fetchResp.ok && fetchResp.blob) {
        blob = await fetchResp.blob();
      } else {
        throw new Error("fetch->blob not available");
      }
    } catch {
      try {
        const base64 = await FileSystem.readAsStringAsync(localUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const dataUrl = `data:${mimeType};base64,${base64}`;
        const resp2 = await fetch(dataUrl);
        blob = await resp2.blob();
      } catch (err) {
        return {
          ok: false,
          error: new Error(
            "Could not construct blob from localUri: " + (err?.message || err)
          ),
        };
      }
    }

    // Build form with blob and retry
    const form2 = new FormData();
    form2.append("fileId", fileId);
    try {
      form2.append("file", blob, name);
    } catch {
      form2.append("file", { uri: localUri, name, type: mimeType });
    }

    let res2 = null;
    try {
      res2 = await fetch(url, {
        method: "POST",
        headers,
        body: form2,
        credentials: "include",
      });
    } catch {
      res2 = null;
    }

    if (res2 && res2.ok) {
      const json = await parseResponse(res2);
      const createdFileId =
        (json && (json.$id || json.id || json.$uid)) || fileId;
      const viewUrl = `${host}/v1/storage/buckets/${BUCKET_ID}/files/${createdFileId}/view?project=${APPWRITE_PROJECT_ID}`;
      return { ok: true, uri: viewUrl, fileId: createdFileId };
    }

    // Final failure — return server message if available
    const inspected = (await parseResponse(res2)) || (await parseResponse(res));
    const errText =
      (inspected && (inspected.message || inspected)) ||
      "Upload failed (unknown)";
    return { ok: false, error: new Error(errText) };
  } catch (err) {
    return { ok: false, error: err };
  }
}
