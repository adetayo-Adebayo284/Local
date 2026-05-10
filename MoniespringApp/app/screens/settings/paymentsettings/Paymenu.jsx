import React, { useRef, useState } from "react";
import { View, Button, StyleSheet } from "react-native";
import PaymentModal from "../../../components/modal/paymentmodal/PaymentModal";
import CardModal from "../../../components/modal/CardModal";
import usePaymentMethods from "../../../hooks/payment/UsePayment";
import { useUser } from "../../../context/UserContext";
import BottomListModal from "../../../components/modal/BottomListModal";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import FontSizes from "../../../constants/FontSize";
import Spacer from "../../../components/themedui/Spacer";
import PaymentPin from "../../../components/modal/paymentpin/PaymentPin";
import MainLoader from "../../../components/loaders/MainLoader";
import { verifyPaymentPin } from "../../../utils/passcodepins/VerifyPayPins";
import { functions } from "../../../lib/appwrite";

const paymentImage = require("../../../../assets/images/iconlist/airtime_mtn.png");

const Paymenu = ({ navigation }) => {
  const paymentModalRef = useRef();
  const [cardModalVisible, setCardModalVisible] = useState(false);
  const [useCashback, setUseCashback] = useState(false);
  const { methods, availableCashback } = usePaymentMethods();
  const [loading, setLoading] = useState(false);
  const { user } = useUser();

  const paymentPinRef = useRef();
  const modalAlertRef = useRef();

  const [cardModalState, setCardModalState] = useState({
    title: "",
    description: "",
    singleBtn: false,
    type: "",
    confirmText: "",
  });

  const openCardModalWithInfo = (title, description) => {
    setCardModalState({
      title,
      description,
      singleBtn: true,
      type: "info",
      confirmText: "Got it",
      cancelText: "",
    });
    setCardModalVisible(true);
  };

  const purchaseAmount = 2000;

  const paymentDetails = [
    { label: "Amount", value: "₦100.00" },
    { label: "Provider", value: "MTN", icon: paymentImage },
    { label: "Mobile Number", value: "08123456789" },
  ];

  const openPaymentModal = () => {
    paymentModalRef.current?.show();
  };

  const closePaymentModal = () => {
    paymentModalRef.current?.hide();
  };

  const handlePaymentModalRequestClose = () => {
    setCardModalState({
      title: "Cancel Payment",
      description: "Are you sure you want to cancel?",
      singleBtn: false,
      type: "cancel",
      confirmText: "Continue Payment",
    });
    setCardModalVisible(true);
  };

  const handlePaymentConfirm = () => {
    if (!user?.userPaymentPin) {
      modalAlertRef.current?.show();
      return;
    }
    paymentPinRef.current?.show?.();
  };

  /* VERIFY PAYMENT PIN */
  const paymentPinErr = (title, message) => {
    setCardModalState({
      title,
      description: message,
      singleBtn: true,
      type: "info",
      confirmText: "Got it",
    });
    setCardModalVisible(true);
  };

  const handleVerifyPin = async (enteredPin) => {
    paymentPinRef.current.hide();
    setLoading(true);

    const status = await verifyPaymentPin(enteredPin, user?.usersDocId);
    setLoading(false);

    switch (status) {
      case "match":
        paymentPinErr("Success ✅", "PIN verified successfully!");
        break;
      case "invalid":
        paymentPinErr("Incorrect PIN ❌", "The PIN you entered is incorrect.");
        break;
      case "no_pin":
        paymentPinErr("No PIN Found", "Please set your Payment PIN first.");
        break;
      default:
        paymentPinErr(
          "Verification Failed",
          "Something went wrong. Try again."
        );
    }
  };

  return (
    <>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Button title="Show Payment Modal" onPress={openPaymentModal} />

        <PaymentModal
          ref={paymentModalRef}
          availableCashback={availableCashback}
          onOpenCardModal={() => setCardModalVisible(true)}
          onRequestClose={handlePaymentModalRequestClose}
          paymentMethods={methods}
          paymentDetails={paymentDetails}
          purchaseAmount={purchaseAmount}
          useCashback={useCashback}
          onToggleCashback={() => setUseCashback((prev) => !prev)}
          onOpenInfo={(title, desc) => openCardModalWithInfo(title, desc)}
          setLoading={setLoading}
          onConfirm={handlePaymentConfirm}
        />

        <CardModal
          visible={cardModalVisible}
          onCancel={() => {
            setCardModalVisible(false);
            if (cardModalState.type === "cancel") {
              closePaymentModal();
            }
          }}
          onConfirm={() => {
            setCardModalVisible(false);
          }}
          title={cardModalState.title}
          description={cardModalState.description}
          cancelText={cardModalState.type === "cancel" ? "Cancel" : "Close"}
          confirmText={cardModalState.confirmText}
          allowBackGestureDismiss={false}
          allowBackdropDismiss={false}
          singleBtn={cardModalState.singleBtn}
        />

        <BottomListModal
          ref={modalAlertRef}
          title="Reminder"
          allowBackdrop={false}
          allowBackGesture={false}
          customRender={() => (
            <ThemedCard>
              <ThemedText style={styles.alerttext}>
                Set a Payment PIN to secure your transactions.
              </ThemedText>
              <Spacer height={15} />
              <ThemedBtn
                title={"Set PIN Now"}
                width="80%"
                onPress={() => {
                  modalAlertRef.current?.hide?.();
                  paymentModalRef.current?.hide?.();
                  navigation.navigate("VerifyLoginPass");
                }}
              />
            </ThemedCard>
          )}
        />

        <PaymentPin
          ref={paymentPinRef}
          onComplete={handleVerifyPin}
          onForgot={() => {
            console.log("Forgot PIN pressed");
          }}
        />
      </View>
      {loading && <MainLoader visible={loading} preventBackGesture />}
    </>
  );
};

export default Paymenu;

const styles = StyleSheet.create({
  alerttext: {
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
});
