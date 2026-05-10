import React, {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  StyleSheet,
  Animated,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Easing } from "react-native-reanimated";
import { spacing } from "../../../utils/responsive/Spacing";
import ThemedBtn from "../../themedui/ThemedBtn";
import { useThemeColors } from "../../../context/useThemeColors";
import { Colors } from "../../../constants/Colors";
import Spacer from "../../themedui/Spacer";
import PaymentHeader from "./PaymentHeader";
import PaymentDetailsList from "./PaymentDetailsList";
import CashbackToggle from "./CashbackToggle";
import PaymentMethodSection from "./PaymentMethodSection";
import FontSizes from "../../../constants/FontSize";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const PaymentModal = forwardRef(
  (
    {
      onConfirm,
      onOpenCardModal,
      onRequestClose,
      onOpenInfo,
      onRequirePinSetup,
      purchaseAmount,
      availableCashback, // cashback value
      useCashback, // cashback toggle value
      onToggleCashback, // function to toggle cashback
      earnBonus, //+₦10 Cashback
      paymentDetails = [], // array of {label, value,}
      paymentMethods = [], // array of payment methods
      setLoading,
    },
    ref
  ) => {
    //...

    const [renderContent, setRenderContent] = useState(false);
    const [usecashback, setUsecashback] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState("balance");

    const modalAlertRef = useRef();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const [finalAmount, setFinalAmount] = useState(purchaseAmount);

    const insets = useSafeAreaInsets();
    const theme = useThemeColors();
    const isDark = theme.mode === "dark";

    const totalBalance = paymentMethods.reduce((acc, method) => {
      const numericBalance = parseFloat(method.balance.replace(/[^\d.-]/g, ""));
      return acc + (isNaN(numericBalance) ? 0 : numericBalance);
    }, 0);

    const showAddMoney = totalBalance < finalAmount;

    const wallet = parseFloat(
      paymentMethods
        .find((m) => m.id === "balance")
        ?.balance.replace(/[^\d.-]/g, "") || 0
    );

    const referral = parseFloat(
      paymentMethods
        .find((m) => m.id === "referral")
        ?.balance.replace(/[^\d.-]/g, "") || 0
    );

    const isPayDisabled = finalAmount > totalBalance;

    useImperativeHandle(ref, () => ({
      show: () => {
        slideAnim.setValue(SCREEN_HEIGHT);
        fadeAnim.setValue(0);
        setRenderContent(true);
        requestAnimationFrame(() => {
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 250,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
              toValue: 0,
              damping: 22,
              stiffness: 170,
              mass: 1,
              useNativeDriver: true,
            }),
          ]).start();
        });
      },
      hide: handleClose,
    }));

    const handleClose = () => {
      fadeAnim.stopAnimation();
      slideAnim.stopAnimation();

      setUsecashback(false);
      setSelectedMethod("balance");
      setFinalAmount(purchaseAmount);

      setRenderContent(false);
    };

    if (!renderContent) return null;

    return (
      <>
        <Modal
          visible={renderContent}
          transparent
          animationType="none"
          statusBarTranslucent
          onRequestClose={() => onRequestClose && onRequestClose()}
        >
          <TouchableWithoutFeedback>
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.modal,
              {
                transform: [{ translateY: slideAnim }],
                opacity: slideAnim.interpolate({
                  inputRange: [0, SCREEN_HEIGHT],
                  outputRange: [1, 0],
                  extrapolate: "clamp",
                }),
                paddingBottom: insets.bottom + 10,
                backgroundColor: isDark ? theme.bgSecondary : theme.bgSecondary,
              },
            ]}
          >
            {/* Header */}

            <PaymentHeader
              finalAmount={finalAmount}
              purchaseAmount={purchaseAmount}
              usecashback={usecashback}
              onRequestClose={onRequestClose}
              theme={theme}
            />

            {/* Scrollable Content */}
            <ScrollView
              style={{ flex: 1, marginTop: 3 }}
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={false}
            >
              {/* Payment Details  */}
              <PaymentDetailsList paymentDetails={paymentDetails} />
              <Spacer height={20} />
              {/* Cashback Toggle  */}
              <CashbackToggle
                availableCashback={availableCashback}
                purchaseAmount={purchaseAmount}
                usecashback={usecashback}
                setUsecashback={setUsecashback}
                setFinalAmount={setFinalAmount}
                setLoading={setLoading}
                theme={theme}
              />

              <Spacer height={10} />
              <PaymentMethodSection
                totalBalance={totalBalance}
                wallet={wallet}
                referral={referral}
                showAddMoney={showAddMoney}
                onOpenInfo={onOpenInfo}
                onAddMoney={() => console.log("Add Money Wallet")}
                setSelectedMethod={setSelectedMethod}
                theme={theme}
              />
            </ScrollView>

            {/* Fixed Button */}
            <ThemedBtn
              title={isPayDisabled ? "Insufficient Balance" : "Pay"}
              onPress={() => {
                if (isPayDisabled) return;
                onConfirm?.();
              }}
              activeOpacity={0.9}
              paddingVertical={15}
              disabled={isPayDisabled}
            />
          </Animated.View>
        </Modal>
      </>
    );
  }
);

export default PaymentModal;

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modal: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingHorizontal: spacing.pH20,
    maxHeight: SCREEN_HEIGHT * 0.75,
    backgroundColor: Colors.white,
    flex: 1,
  },
  alerttext: {
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
});
