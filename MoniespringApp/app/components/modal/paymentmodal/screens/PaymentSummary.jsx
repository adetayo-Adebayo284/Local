import React, { useState, useRef, useEffect } from "react";
import { paymentMapper } from "../utils/PaymentMapper";
import { StyleSheet, View, InteractionManager } from "react-native";
import { useSelector } from "react-redux";
import { useThemeColors } from "../../../../context/useThemeColors";
import { AmountFormat } from "../../../amountbox/utils/PhoneUtils";
import { verifyPayPin } from "../../paymentpin/utils/VerifyPayPins";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { GlobalStyles } from "../../../../constants/Colors";
import { useDispatch } from "react-redux";
import { paymentProcessors } from "../../../../Redux/paymentprocessor/PaymentProcessors.jsx";
import {
  selectSpringCash,
  selectWalletBalance,
  selectReferralBalance,
  selectTotalBalance,
} from "../../../../Redux/store/walletSlice";
import { ModalActions } from "../../../customBottmSheet/utils/ModalActions.jsx";
import * as Haptics from "expo-haptics";
import Toast from "react-native-toast-message";
import { usePaymentBiometricToggle } from "../../../../screens/settings/paymentsettings/paymentBiometric/usePayBiometricToggle.jsx";
import PaymentDetailsList from "../PaymentDetailsList";
import ThemedScrolled from "../../../themedui/ThemedScrolled";
import Spacer from "../../../themedui/Spacer";
import ThemedCard from "../../../themedui/ThemedCard";
import ThemedBtn from "../../../themedui/ThemedBtn";
import PaymentHeader from "../PaymentHeader";
import PaymentMethodSection from "../PaymentMethodSection";
import AnimatedEntryView from "../../../animations/AnimatedEntryView";
import SpringCashToggle from "../SpringCashToggle";
import ThemedView from "../../../themedui/ThemedView.jsx";

const PaymentSummary = ({ route, navigation }) => {
  const theme = useThemeColors();
  const { user } = useUser();
  const dispatch = useDispatch();

  const { isEnabled: isPaymentBiometricEnabled, authenticateBiometric } =
    usePaymentBiometricToggle(user?.usersDocId);

  const [springcashToDeduct, setSpringcashToDeduct] = useState(0);
  const [showContent, setShowContent] = useState(false);

  const springCashBalance = useSelector(selectSpringCash);
  const walletBalance = useSelector(selectWalletBalance);
  const refferalBalance = useSelector(selectReferralBalance);
  const TotalBalance = useSelector(selectTotalBalance);

  const { type } = route.params;
  const routeMobileData = route.params?.mobileData ?? null;
  const reduxPurchaseData = useSelector((s) => s[type] ?? {});
  const purchaseData = routeMobileData ?? reduxPurchaseData;

  const purchaseAmount = Number.isFinite(Number(purchaseData?.amount))
    ? Number(purchaseData.amount)
    : Number.isFinite(Number(purchaseData?.price))
    ? Number(purchaseData.price)
    : Number(purchaseData?.priceLabel ?? 0) || 0;

  const details = paymentMapper[type] ? paymentMapper[type](purchaseData) : [];

  const [usespringCash, setUseSpringCash] = useState(false);
  const [finalAmount, setFinalAmount] = useState(purchaseAmount);
  const [loading, setLoading] = useState(false);
  const prevValue = useRef(usespringCash);
  const spendable = (walletBalance || 0) + (refferalBalance || 0);
  const isAffordable = spendable >= finalAmount;

  const showLoader = (dbg = false) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handlePaymentErr = (retryCallback = () => {}) => {
    const actionId = `error_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        showLoader(true);
        setTimeout(() => {
          hideLoader();
          retryCallback();
        }, 250);
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbgOut: true,
      dbg: true,
      dbgPan: true,
      sheetType: "paymentPinIncorrect",
      dynamic: { retries: 5 },
    });
  };

  useEffect(() => {
    if (prevValue.current !== usespringCash) {
      showLoader(true);
      const timeout = setTimeout(() => {
        if (usespringCash) {
          const deducted = Math.min(springCashBalance, purchaseAmount);
          setSpringcashToDeduct(deducted);
          setFinalAmount(purchaseAmount - deducted);
        } else {
          setSpringcashToDeduct(0);
          setFinalAmount(purchaseAmount);
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        hideLoader();
      }, 1200);

      prevValue.current = usespringCash;
      return () => clearTimeout(timeout);
    }
  }, [usespringCash, purchaseAmount, springCashBalance]);

  const processPaymentConfirmed = async () => {
    showLoader(true);
    try {
      const processor = paymentProcessors[type];
      if (!processor) {
        console.warn(`No processor found for type: ${type}`);
        hideLoader();
        return false;
      }

      const result = await dispatch(
        processor({
          cost: purchaseAmount,
          applySpringCash: usespringCash,
          springcashEarned: purchaseData?.springcash,
          phone: purchaseData?.phone,
          provider: purchaseData?.provider,
          icon: purchaseData?.icon,
          status: "success",
          usersDocId: user?.usersDocId,
          item: purchaseData,
          transactionSubtype: purchaseData?.transactionSubtype ?? "standard",
          bundleId: purchaseData?.bundleId ?? null,
          stockBefore: purchaseData?.stockBefore ?? purchaseData?.stock ?? null,
        })
      );

      if (!result?.ok) {
        console.warn(
          "Payment processor returned error:",
          result?.error ?? result
        );
        hideLoader();
        handlePaymentStatusType(type);
        return false;
      }

      hideLoader();
      handlePaymentStatusType(type);
      return true;
    } catch (err) {
      console.error("processPaymentConfirmed failed:", err);
      hideLoader();
      handlePaymentErr(openPaymentPinSheet);
      return false;
    }
  };

  // navigation-driven sheet: open sheet and register onConfirm handler
  const openPaymentPinSheet = () => {
    const actionId = `payment_pin_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async (enteredPin) => {
        showLoader(true);

        try {
          const response = await verifyPayPin({
            pin: enteredPin,
            userDocId: user?.usersDocId,
          });
          if (!response?.success || response?.data?.error === "Invalid PIN") {
            hideLoader();
            setTimeout(() => {
              handlePaymentErr(openPaymentPinSheet);
            }, 200);
            return true;
          }

          // PIN ok -> run the payment processor
          const ok = await processPaymentConfirmed();
          return ok;
        } catch (err) {
          console.error("PIN verify/process error:", err);
          hideLoader();
          setTimeout(() => {
            handlePaymentErr();
          }, 200);
          return true;
        }
      },
    };

    navigation.navigate("PaymentPinSheet", {
      actionId,
    });
  };

  /* HANDLE CONFIRM PAYMENT (entry triggered by PAY button) */
  const handleConfirmPayment = async () => {
    const originalAmount = purchaseAmount || 0;
    const springDeduction = usespringCash
      ? Math.min(springCashBalance, originalAmount)
      : 0;
    const finalAmt = originalAmount - springDeduction;

    console.log("=== Payment Breakdown ===");
    console.log("Type:", type);
    console.log("PurchaseData:", purchaseData);
    console.log("Use SpringCash:", usespringCash);
    console.log("Original Amount:", AmountFormat(originalAmount));
    console.log("SpringCash Used:", AmountFormat(springDeduction));
    console.log("Final Amount to Deduct:", AmountFormat(finalAmt));
    console.log("========================");

    if (isPaymentBiometricEnabled) {
      try {
        const authResult = await authenticateBiometric({
          promptMessage: "Verify fingerprint",
          cancelLabel: "Use Payment PIN",
        });

        if (!authResult?.success) {
          if (authResult?.cancelled) {
            openPaymentPinSheet();
            return;
          }
          Toast.show({
            type: "customToast",
            text1: authResult?.error || "Payment biometric failed.",
          });
          openPaymentPinSheet();
          return;
        }

        if (authResult?.needPin) {
          openPaymentPinSheet();
          return;
        }

        const storedPin = authResult.storedPin;
        if (!storedPin) {
          openPaymentPinSheet();
          return;
        }

        showLoader(true);
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const resp = await verifyPayPin({
          pin: storedPin,
          userDocId: user?.usersDocId,
          mode: "verify",
        });

        if (!resp?.success) {
          hideLoader();
          const msg = resp?.data?.error || "Payment verification failed";
          Toast.show({ type: "customToast", text1: msg });
          openPaymentPinSheet();
          return;
        }

        // server verified storedPin -> proceed
        await processPaymentConfirmed();
        return;
      } catch (err) {
        console.error("Biometric flow unexpected error:", err);
        hideLoader();
        openPaymentPinSheet();
        return;
      }
    }
    openPaymentPinSheet();
  };

  const handlePaymentStatusType = (type) => {
    navigation.navigate("PaymentStatus", { type });
  };

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => setShowContent(true), 200);
    });
    return () => task.cancel();
  }, []);

  return (
    <>
      {showContent && (
        <AnimatedEntryView
          from="top"
          duration={300}
          delay={0}
          waitForInteractions
          style={{ flex: 1 }}
        >
          <ThemedScrolled style={GlobalStyles.containerExt}>
            <PaymentHeader
              purchaseAmount={purchaseAmount}
              finalAmount={finalAmount}
              usespringCash={usespringCash}
              loading={loading}
              theme={theme}
              showCloseIcon={false}
            />

            <PaymentDetailsList paymentDetails={details} />
            <Spacer height={30} />

            <SpringCashToggle
              availableSpringCash={springCashBalance}
              purchaseAmount={purchaseAmount}
              usespringCash={usespringCash}
              setUseSpringCash={setUseSpringCash}
              springcashToDeduct={springcashToDeduct}
              setFinalAmount={setFinalAmount}
              showLoader={showLoader}
              hideLoader={hideLoader}
            />

            <Spacer height={10} />

            <PaymentMethodSection
              wallet={walletBalance}
              totalBalance={TotalBalance}
              showAddMoney={!isAffordable}
            />
          </ThemedScrolled>

          <ThemedCard style={GlobalStyles.bottomContainer}>
            <ThemedBtn
              title={"PAY"}
              onPress={handleConfirmPayment}
              paddingVertical={13}
              style={GlobalStyles.fixedBtn}
              disabled={loading || !isAffordable}
              fontSize={16}
              width="80%"
            />
          </ThemedCard>
        </AnimatedEntryView>
      )}
    </>
  );
};

export default PaymentSummary;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
});
