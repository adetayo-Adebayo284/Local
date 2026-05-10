import { useState, useRef } from "react";
import { Platform, Alert, Linking, Keyboard } from "react-native";
import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useUser } from "../../context/user/usercontext/UserContext";
import { useIdentity } from "../../context/user/hooks/useIdentity";
import { databases } from "../../lib/appwrite";
import { resolveUsersDocId } from "../../context/user/usercontext/userProfile";
import { APPWRITE_DATABASE_ID, APPWRITE_USERS_COLLECTION_ID } from "@env";
import { computeTierFromDoc } from "../../context/user/hooks/userHelpers";
/**
 * useVerifyId hook
 */
export default function useVerifyId({ initialIdType } = {}) {
  const route = useRoute();
  const navigation = useNavigation();

  // --- top-level hooks (must be here)
  const {
    user,
    verifyNIN,
    verifyBVN,
    refreshUser,
    setNinProfile,
    setBvnProfile,
  } = useUser();

  const { setHasBvn, setHasNin } = useIdentity();

  const showLoader = (dbg = true) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  // Close the modal in a way that ensures the sheet route is popped (backdrop removed)
  // Prefers closeAndGoBack (if present), otherwise calls closeSheet with forceGoBack:true
  const closeModalAndEnsureGone = async (actionId, postDelay = 80) => {
    if (!actionId) return;

    // ensure registry is ready
    await waitForModalReady(actionId, 2000);

    try {
      const entry = ModalActions?.[actionId];
      if (entry?.closeAndGoBack && typeof entry.closeAndGoBack === "function") {
        await entry.closeAndGoBack();
      } else if (entry?.closeSheet && typeof entry.closeSheet === "function") {
        // request it to force a goBack so the sheet route is popped
        await entry.closeSheet({ forceGoBack: true });
      } else if (entry?.closeSheet && typeof entry.closeSheet === "function") {
        // fallback: call closeSheet normally
        await entry.closeSheet();
      }
    } catch (err) {
      console.warn(
        `[useVerifyId] closeModalAndEnsureGone failed for ${actionId}:`,
        err
      );
    }

    // Small extra margin to ensure backdrop fully removed on slower devices
    await waitForMs(postDelay);
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const idType = (initialIdType || route?.params?.idType || "nin")
    .toString()
    .toLowerCase();

  const [value, setValue] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);
  const [isBtnDisabled, setIsBtnDisabled] = useState(true);

  const [showModal, setShowModal] = useState(false);
  // Store and expose the current BottomSheet actionId
  const [currentActionId, setCurrentActionId] = useState(null);
  const sheetActionIdRef = useRef(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const pendingNavRef = useRef(null);
  const waitForMs = (ms) => new Promise((r) => setTimeout(r, ms));

  // Wait until ModalActions[actionId] exists and has a closeSheet function
  const waitForModalReady = async (actionId, timeout = 2000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (
        ModalActions?.[actionId] &&
        typeof ModalActions[actionId].closeSheet === "function"
      ) {
        return true;
      }
      // small backoff
      // eslint-disable-next-line no-await-in-loop
      await waitForMs(50);
    }
    return false;
  };

  const runPendingNav = () => {
    const action = pendingNavRef.current;
    pendingNavRef.current = null;
    if (typeof action === "function") {
      try {
        // call the action. it may be async -> return a promise
        const res = action();
        // if it returned a promise, attach a catch so rejections are handled
        if (res && typeof res.then === "function") {
          res.catch((e) => {
            console.warn(
              `[useVerifyId:${idType}] pendingNav async action rejected:`,
              e
            );
          });
        }
      } catch (e) {
        console.warn(`[useVerifyId:${idType}] pendingNav action threw:`, e);
      }
    }
  };

  const scheduleAfterModalHide = (action) => {
    pendingNavRef.current = action;
    // show modal so it can be hidden (the screen will call setShowModal(false) later)
    setShowModal(true);
  };

  const config = {
    nin: {
      title: "Verify NIN",
      placeholder: "Enter your NIN Number",
      footerTitle: "To retrieve your NIN, dial",
      actionTitle: "*346#",
      successAnim: require("../../../assets/animations/Successex.json"),
      failedAnim: require("../../../assets/animations/failed.json"),
      verifier: verifyNIN,
    },
    bvn: {
      title: "Verify BVN",
      placeholder: "Enter your BVN Number",
      footerTitle: "To retrieve your BVN, dial",
      actionTitle: "*346#",
      successAnim: require("../../../assets/animations/Successex.json"),
      failedAnim: require("../../../assets/animations/failed.json"),
      verifier: verifyBVN,
    },
  };

  const conf = config[idType] || config.nin;

  const onChangeText = (text) => {
    const onlyDigits = text.replace(/\D/g, "");
    setValue(onlyDigits);
    setIsBtnDisabled(onlyDigits.length !== 11);
  };

  const confirmHelpAction = () => {
    if (idType === "nin") {
      if (Platform.OS === "android") {
        const ussdCode = "*346#";
        const encoded = encodeURIComponent(ussdCode);
        Linking.openURL(`tel:${encoded}`).catch(() =>
          Alert.alert("Error", "Unable to open dialer")
        );
      } else {
        Alert.alert(
          "Not supported",
          "Dialing USSD codes is not supported on iOS. Please dial *346# manually."
        );
      }
    }
  };

  // -------------------------
  // Inline recompute + persist (safe for calling from this hook)
  // -------------------------
  const recomputeTierManually = async (usersDocId) => {
    if (!usersDocId) {
      throw new Error("usersDocId required to recompute tier");
    }

    try {
      // 1) fetch latest users doc
      const userDoc = await databases.getDocument(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        usersDocId
      );

      if (!userDoc) {
        throw new Error("User document not found");
      }

      // 2) compute new tier
      const newTier = computeTierFromDoc(userDoc);

      const currentTier = Number(userDoc.userTier ?? 0);
      if (Number(currentTier) === Number(newTier)) {
        // nothing to do
        console.log(
          `[useVerifyId] recomputeTierManually: tier already ${newTier}, no update`
        );
        return { ok: true, updated: false, newTier };
      }

      // 3) persist only the changed field (userTier)
      await databases.updateDocument(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        usersDocId,
        { userTier: Number(newTier) }
      );

      console.log(
        `[useVerifyId] recomputeTierManually: updated tier -> ${newTier}`
      );
      return { ok: true, updated: true, newTier };
    } catch (err) {
      console.error("recomputeTierManually failed:", err);
      throw err;
    }
  };

  // -------------------------
  // Main handler
  // -------------------------
  const handleNext = async () => {
    Keyboard.dismiss();
    setBtnLoading(true);

    try {
      await waitForMs(400);

      const digits = (value || "").toString().replace(/\D/g, "").trim();

      console.log(
        `[useVerifyId:${idType}] attempt — ${idType.toUpperCase()}:`,
        digits
      );

      if (digits.length !== 11) {
        throw new Error(`${idType.toUpperCase()} must be 11 digits`);
      }

      const verifier = conf.verifier;
      if (!verifier) throw new Error("Verification function not available");

      const userId = route?.params?.userId ?? null;
      const phoneFromRoute = route?.params?.phone ?? null;
      const modeFromRoute = route?.params?.mode ?? null;

      // ------------------------- Recovery flow -------------------------
      if (userId) {
        try {
          const res = await verifier(digits, {
            userId,
            phone: phoneFromRoute,
            mode: "recovery",
          });

          if (res && typeof res === "object" && res.success) {
            setErrorMsg(`${idType.toUpperCase()} verified successfully`);
            setIsSuccess(true);
            setBtnLoading(false);
            // Generate and store actionId for the sheet
            const actionId = `verifyid_result_${Date.now()}`;
            sheetActionIdRef.current = actionId;
            setCurrentActionId(actionId);
            setShowModal(true);

            // Wait for modal animation, then close the sheet programmatically
            await waitForMs(1200);
            // ensure the sheet has registered and then close it (pop the sheet route)
            await closeModalAndEnsureGone(actionId, 100);
            setShowModal(false);

            // After modal is hidden and backdrop removed, show loader and navigate
            await waitForMs(100);
            showLoader?.();
            await waitForMs(400);
            hideLoader?.();
            navigation.replace("PassRecNewPin", {
              phone: phoneFromRoute,
              userId,
              idType,
              idNumber: digits,
              mode: modeFromRoute ?? "forgotLoginPin",
            });
            return;
          }

          if (res && typeof res === "object" && !res.success) {
            setErrorMsg(
              res.message ||
                `Incorrect ${idType.toUpperCase()} for this account`
            );
            setIsSuccess(false);
            setShowModal(true);
            setBtnLoading(false);
            return;
          }

          // fallback truthy success
          if (res) {
            setErrorMsg(`${idType.toUpperCase()} verified successfully`);
            setIsSuccess(true);
            setBtnLoading(false);
            const actionId = `verifyid_result_${Date.now()}`;
            sheetActionIdRef.current = actionId;
            setCurrentActionId(actionId);
            setShowModal(true);

            await closeModalAndEnsureGone(actionId, 100);
            setShowModal(false);
            await waitForMs(100);
            showLoader?.();
            await waitForMs(400);
            hideLoader?.();
            navigation.replace("PassRecNewPin", {
              phone: phoneFromRoute,
              userId,
              idType,
              idNumber: digits,
              mode: modeFromRoute ?? "forgotLoginPin",
            });
            return;
          }

          setErrorMsg(`Incorrect ${idType.toUpperCase()} for this account`);
          setIsSuccess(false);
          setShowModal(true);
          setBtnLoading(false);
          return;
        } catch (err) {
          setErrorMsg(
            err?.message ?? `Incorrect ${idType.toUpperCase()} for this account`
          );
          setIsSuccess(false);
          setShowModal(true);
          setBtnLoading(false);
          return;
        }
      }

      // ------------------------- Registration / Upgrade flow -------------------------
      try {
        const regRes = await verifier(digits, {
          duringSignup: true,
        });
        if (regRes && typeof regRes === "object" && regRes.success) {
          setErrorMsg(`${idType.toUpperCase()} verified successfully`);
          setIsSuccess(true);
          setBtnLoading(false);
          const actionId = `verifyid_result_${Date.now()}`;
          sheetActionIdRef.current = actionId;
          setCurrentActionId(actionId);
          setShowModal(true);

          // UPGRADE flow (user is already logged in & wants to upgrade)
          if (route?.params?.upgradeFlow) {
            await waitForMs(1200);
            await closeModalAndEnsureGone(actionId, 100);
            setShowModal(false);
            await waitForMs(100);
            // perform upgrade job AFTER modal hidden (avoid modal lifecycle/race)
            // ...existing code for upgrade job...
            (async () => {
              /* Lines 321-400 omitted */
            })();
            return;
          }

          // Normal registration flow: after modal, show loader and navigate
          await waitForMs(1200);
          await closeModalAndEnsureGone(actionId, 120);
          setShowModal(false);
          await waitForMs(100);
          showLoader?.();
          await waitForMs(800);
          hideLoader?.();
          setTimeout(() => navigation.navigate("SignEm"), 250);
          return;
        }

        if (regRes && typeof regRes === "object" && !regRes.success) {
          throw new Error(
            regRes.message || `Invalid ${idType.toUpperCase()} provided.`
          );
        }

        // truthy fallback
        if (regRes) {
          setErrorMsg(`${idType.toUpperCase()} verified successfully`);
          setIsSuccess(true);
          setBtnLoading(false);
          const actionId = `verifyid_result_${Date.now()}`;
          sheetActionIdRef.current = actionId;
          setCurrentActionId(actionId);
          setShowModal(true);

          await waitForMs(1200);
          await closeModalAndEnsureGone(actionId, 120);
          setShowModal(false);
          await waitForMs(100);
          showLoader?.();
          await waitForMs(800);
          hideLoader?.();
          setTimeout(() => navigation.navigate("SignEm"), 250);
          return;
        }

        throw new Error(`Invalid ${idType.toUpperCase()} provided.`);
      } catch (err) {
        setErrorMsg(err?.message ?? "An error occurred");
        setIsSuccess(false);
        setShowModal(true);
        setBtnLoading(false);
        return;
      }
    } catch (err) {
      setErrorMsg(err?.message ?? "An error occurred");
      setIsSuccess(false);
      setShowModal(true);
      setBtnLoading(false);
    }
  };

  const onModalHide = () => {
    setShowModal(false);
    runPendingNav();
  };

  return {
    idType,
    conf,
    value,
    btnLoading,
    isBtnDisabled,
    isSuccess,
    errorMsg,
    showModal,
    onChangeText,
    handleNext,
    confirmHelpAction,
    setShowModal,
    onModalHide,
    scheduleAfterModalHide,
    currentActionId,
  };
}
