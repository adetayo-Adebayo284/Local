import React, { useEffect, useState, useRef } from "react";
import { GlobalStyles } from "../../../../../constants/Colors";
import { InteractionManager, View } from "react-native";
import { useAmountOptions } from "../hooks/useAmountOptions";
import { calculateSpringCash } from "../../../../../components/amountbox/utils/PhoneUtils.jsx";
import { useDispatch } from "react-redux";
import { setAirtimeDetails } from "../redux/airtimeSlice.js";
import { parseAmount } from "../../../../../components/modal/paymentmodal/hooks/UsePayment";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../../../../../context/user/usercontext/UserContext";
import { usePaymentPin } from "../../../../../components/modal/paymentpin/context/PaymentPinContext.jsx";
import { checkAndCachePaymentPin } from "../../../../../components/modal/paymentmodal/utils/checkAndCachePaymentPin.jsx";

import {
  SERVICE_PROVIDER_ICONS,
  SERVICE_PROVIDER_NAMES,
} from "../../../../transactions/components/TransactionFilterMap.jsx";
import Shortads from "../../../../../components/ads/Shortads";
import ThemedScrolled from "../../../../../components/themedui/ThemedScrolled";
import ServiceProvd from "../../../../../components/serviceprovider/ServiceProvd";
import MoreServBtn from "../../../../../components/moreservicebox/MoreServBtn";
import MoreService from "../../../../../../assets/data/MoreServices.json";
import Spacer from "../../../../../components/themedui/Spacer";
import serviceProviderData from "../../../../../../assets/data/ServiceProvider.json";
import AnimatedHeight from "../../../../../components/animations/AnimateHeight.jsx";
import { Alert } from "react-native";
import { useSelector } from "react-redux";
import { selectWallet } from "../../../../../Redux/store/walletSlice.jsx";

import { ModalActions } from "../../../../../components/customBottmSheet/utils/ModalActions";

const LoadAirtime = () => {
  const navigation = useNavigation();
  const { hasPaymentPin, updatePaymentPin } = usePaymentPin();
  const [showRecentModal, setShowRecentModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [showContent, setShowContent] = useState(false);
  const [showMoreBtn, setShowMoreBtn] = useState(false);
  const { walletBalance } = useSelector(selectWallet);
  const { user } = useUser();
  const timersRef = useRef({ ui: null, strict: null });
  const processingRef = useRef(false);
  const dispatch = useDispatch();

  useEffect(() => {
    return () => {
      // cleanup timers on unmount
      if (timersRef.current.ui) clearTimeout(timersRef.current.ui);
      if (timersRef.current.strict) clearTimeout(timersRef.current.strict);
      processingRef.current = false;
    };
  }, []);

  const providerContext = React.useRef({
    serviceProviders: [],
    activeId: null,
    handleProviderSelect: () => {},
  });

  // inside SetMenuLs component
  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // fallback — do nothing or navigate to a safe screen
      // navigation.navigate('Home'); // optional fallback
    }
  };

  // -----------------------------
  // Handle Airtime Payment (now uses LoaderScrn)
  // -----------------------------
  // const handleAirtimePayment = async ({ amount, phoneNumber, provider }) => {
  //   // prevent double submissions
  //   if (processingRef.current) return;
  //   processingRef.current = true;

  //   // navigation.navigate("LoaderScrn", { dbg: true });

  //   try {
  //     const payAmount = parseAmount(amount);
  //     const springcashValue = calculateSpringCash(payAmount);

  //     const pinExists = await checkAndCachePaymentPin(user?.usersDocId, {
  //       forceServer: true,
  //     });
  //     updatePaymentPin(pinExists);

  //     dispatch(
  //       setAirtimeDetails({
  //         phone: phoneNumber,
  //         amount: payAmount,
  //         provider: provider?.name,
  //         icon: provider?.src,
  //         springcash: springcashValue,
  //       })
  //     );

  //     // small wait to smooth UI transition

  //     if (!pinExists) {
  //       processingRef.current = false;
  //       navigation.navigate("PaymentPinReminder", {
  //         redirectTo: "PaymentSummarySheet",
  //         airtimeData: { amount, phoneNumber, provider },
  //       });
  //     } else {
  //       processingRef.current = false;
  //       navigation.navigate("PaymentSummarySheet", {
  //         type: "airtime",
  //         dbg: false,
  //         dbgOut: false,
  //         dbgPan: false,
  //       });
  //     }
  //   } catch (err) {
  //     // removed stray 'I;' and rethrow after cleanup
  //     processingRef.current = false;
  //     throw err;
  //   }
  // };

  const handlePaymentErr = () => {
    const actionId = `error_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async () => {
        // Close the sheet first
        await ModalActions[actionId]?.closeSheet?.();

        // Delay 200ms, then navigate
        setTimeout(() => {
          navigation.navigate("AddMoneyScrn");
        }, 200);
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbgOut: true,
      dbg: false,
      dbgPan: true,
      sheetType: "insuffficientBal",
    });
  };

  const handleAirtimePayment = async ({ amount, phoneNumber, provider }) => {
    if (processingRef.current) return;
    processingRef.current = true;

    try {
      const payAmount = parseAmount(amount);
      if (!payAmount || payAmount <= 0) {
        processingRef.current = false;
        Alert.alert("Invalid amount", "Please enter a valid amount.");
        return;
      }

      // Check wallet balance
      if (walletBalance < payAmount) {
        processingRef.current = false;
        handlePaymentErr();
        return;
      }

      // Save airtime details
      dispatch(
        setAirtimeDetails({
          phone: phoneNumber,
          amount: payAmount,
          provider: provider?.name,
          icon: provider?.src,
          springcash: 0,
        })
      );

      processingRef.current = false;
      navigation.navigate("PaymentSummarySheet", { type: "airtime" });
    } catch (err) {
      processingRef.current = false;
      console.error("handleAirtimePayment error:", err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        setShowContent(true);
      }, 100);

      setTimeout(() => {
        setShowMoreBtn(true);
      }, 400);
    });

    return () => task.cancel();
  }, []);

  // ---------- Navigation-based provider picker ----------
  const openProviderPicker = () => {
    const actionId = `pick_provider_${Date.now()}`;

    // register action handler so BottomSheetModalScreen can call it
    ModalActions[actionId] = {
      onSelect: async (item) => {
        try {
          // call ServiceProvd registered handler if present
          providerContext.current.handleProviderSelect?.(item);
        } catch (e) {
          // swallow any handler error but still attempt to close sheet
          console.warn("provider select handler error", e);
        }
        // close the sheet (if BottomSheetModalScreen exposes closeAndGoBack)
        try {
          await ModalActions[actionId]?.closeAndGoBack?.();
        } catch (e) {
          // ignore
        }
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps: {
        sheetTitle: "Select Provider",
        sheetDescription: "Choose your airtime provider",
        sheetBtn: false,
        listProps: {
          data: providerContext.current.serviceProviders || [],
          showImage: true,
          imageKey: "src",
          showRadio: true,
          closeDelay: 200,
          keyExtractor: (item) => item.id,
          itemTitleKey: "name",
          selectedId: providerContext.current.activeId,
          onSelect: (item) => {
            ModalActions[actionId]?.onSelect?.(item);
          },
        },
      },
      sheetHeight: 420,

      dbg: false,
      dbgPan: false,
      dbgOut: true,
    });
  };

  return (
    <>
      <ThemedScrolled>
        <View style={[GlobalStyles.allContainer, { flex: 1 }]}>
          <Shortads
            onPress={() => navigation.navigate("Data")}
            imageUrl="https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/689531ae00027f9a639b/view?project=67ffd77c0006f3f6290a&mode=admin"
            style={{ height: 50 }}
          />

          {showContent && (
            <AnimatedHeight style={GlobalStyles.containerBox}>
              <ServiceProvd
                category="airtime"
                providerIcons={SERVICE_PROVIDER_ICONS}
                providerDisplayNames={SERVICE_PROVIDER_NAMES}
                serviceProviderData={serviceProviderData}
                imagePress={true}
                onExposeData={(data) => {
                  providerContext.current = data;
                }}
                imageOnPress={() => {
                  openProviderPicker();
                }}
                amountOptionsHook={useAmountOptions}
                amountInputPlaceholder="₦50 - ₦500,000"
                showRecentModal={showRecentModal}
                setShowRecentModal={setShowRecentModal}
                onSelectProvider={setSelectedProvider}
                onSelectAmountOption={handleAirtimePayment}
                onPressPay={handleAirtimePayment}
              />
              <Spacer height={15} />
              <MoreServBtn
                sectionTitle="More Services"
                animateIn={showMoreBtn}
                showRecentModal={showRecentModal}
                setShowRecentModal={setShowRecentModal}
                services={MoreService["Airtime"]}
              />
            </AnimatedHeight>
          )}
        </View>
      </ThemedScrolled>
    </>
  );
};

export default LoadAirtime;
