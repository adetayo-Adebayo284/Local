import { Platform, Share as RNShare } from "react-native";
import * as Clipboard from "expo-clipboard";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import Toast from "react-native-toast-message";

/**
 * Copies text to clipboard and shows a toast.
 * @param {string} text
 */
export const copyToClipboard = async (text) => {
  if (!text) return;
  await Clipboard.setStringAsync(text);
  Toast.show({
    type: "customToast",
    text1: "Copied to clipboard",
    visibilityTime: 1200,
  });
};

/**
 * shareReceiptImage
 * @param {object} contentRef - ref to the view to capture (required)
 * @param {object} opts - options: { receiptDetails, transactionNo, amount, dateTime, filePrefix, format, quality, delayMs }
 */
export async function shareReceiptImage(contentRef, opts = {}) {
  if (!contentRef || !contentRef.current) {
    throw new Error("contentRef is required and must be mounted");
  }

  const {
    receiptDetails = null,
    transactionNo = null,
    amount = null,
    dateTime = null,
    filePrefix = "Receipt",
    format = "jpg", // "jpg" or "png"
    quality = 0.92,
    delayMs = 120,
    cleanup = true,
  } = opts;

  // small delay to allow images/layout to finish painting
  await new Promise((res) => setTimeout(res, delayMs));

  // capture
  const tmpUri = await captureRef(contentRef, {
    format,
    quality,
    result: "tmpfile",
  });

  // choose transaction id: prefer explicit param, then extract from details (array/object), else timestamp
  let txnRaw = transactionNo || null;

  if (!txnRaw && Array.isArray(receiptDetails)) {
    const txnRow = receiptDetails.find((r) => {
      const label = (r?.label || "").toString().toLowerCase();
      return label.includes("transaction") && label.includes("no");
    });
    if (txnRow && txnRow.value) txnRaw = String(txnRow.value);
  }

  if (
    !txnRaw &&
    receiptDetails &&
    typeof receiptDetails === "object" &&
    !Array.isArray(receiptDetails)
  ) {
    const pd = receiptDetails;
    txnRaw =
      pd.transactionNo ||
      pd.transaction_id ||
      pd.txn_id ||
      pd.txn ||
      pd.reference ||
      pd.id ||
      pd.transactionId ||
      pd.transactionNumber ||
      null;
  }

  if (!txnRaw) txnRaw = String(Date.now());

  // sanitize filename
  const safeTxn = String(txnRaw)
    .replace(/[^a-zA-Z0-9-_]/g, "_")
    .slice(0, 64);
  const filename = `${filePrefix}_${safeTxn}.${format}`;
  const dest = FileSystem.cacheDirectory + filename;

  // attempt move, fallback to copy->delete, else use tmpUri directly
  let fileToShare = tmpUri;
  try {
    await FileSystem.moveAsync({ from: tmpUri, to: dest });
    fileToShare = dest;
  } catch (moveErr) {
    try {
      await FileSystem.copyAsync({ from: tmpUri, to: dest });
      await FileSystem.deleteAsync(tmpUri, { idempotent: true });
      fileToShare = dest;
    } catch (copyErr) {
      // keep tmpUri as fallback
      fileToShare = tmpUri;
    }
  }

  const normalized =
    Platform.OS === "android" && !fileToShare.startsWith("file://")
      ? "file://" + fileToShare
      : fileToShare;

  // Build a friendly share message/title
  let shareTitle = `${filePrefix} ${safeTxn}`;
  if (amount) {
    // amount can be number or string; do small formatting
    shareTitle = `${filePrefix} ₦${amount} – ${safeTxn}`;
  }
  let shareMessage = shareTitle;
  if (dateTime) {
    shareMessage = `${shareMessage}\n${dateTime}`;
  }

  // share using expo-sharing when available, else RN Share
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(normalized);
  } else {
    await RNShare.share({
      url: normalized,
      title: shareTitle,
      message: shareMessage,
    });
  }

  // cleanup optionally
  if (cleanup && fileToShare !== tmpUri) {
    try {
      await FileSystem.deleteAsync(fileToShare, { idempotent: true });
    } catch (_) {
      /* ignore */
    }
  }

  return { filename, path: normalized };
}
