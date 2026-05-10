import * as Device from "expo-device";
import { account } from "../../../lib/appwrite";

/**
 * Fetch device information using expo-device.
 * Returns a plain object or null on error.
 *
 * @returns {Promise<{deviceName?: string|null, modelName?: string|null, osName?: string|null, osVersion?: string|null, platformApiLevel?: any|null, manufacturer?: string|null}|null>}
 */
export async function fetchDeviceInfo() {
  try {
    return {
      deviceName: Device.deviceName || null,
      modelName: Device.modelName || null,
      osName: Device.osName || null,
      osVersion: Device.osVersion || null,
      platformApiLevel: Device.platformApiLevel || null,
      manufacturer: Device.manufacturer || null,
    };
  } catch (e) {
    console.warn("fetchDeviceInfo error:", e);
    return null;
  }
}

/**
 * Convenience helper: return only the current session id (or null) using client Account.
 *
 * @returns {Promise<string|null>}
 */
export async function getCurrentSessionId() {
  try {
    const session = await account.getSession("current");
    return session.$id;
  } catch (err) {
    console.warn("getCurrentSessionId failed:", err?.message || err);
    return null;
  }
}
