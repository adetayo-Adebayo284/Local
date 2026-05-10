import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { GlobalStyles, Colors } from "../../../../../constants/Colors";
import { spacing } from "../../../../../utils/responsive/Spacing";
import {
  InteractionManager,
  StyleSheet,
  View,

} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DataBundles } from "../components/DataBundles";
import { useUser } from "../../../../../context/user/usercontext/UserContext";
import { usePaymentPin } from "../../../../../components/modal/paymentpin/context/PaymentPinContext";
import { useDispatch } from "react-redux";
import { parseAmount } from "../../../../../components/modal/paymentmodal/hooks/UsePayment";
import { calculateSpringCash } from "../../../../../components/amountbox/utils/PhoneUtils";
import { setMobileDataDetails } from "../redux/mobileDataSlice";
import { useMobileDataBundles } from "../hooks/useMobileDataBundles";
import { checkAndCachePaymentPin } from "../../../../../components/modal/paymentmodal/utils/checkAndCachePaymentPin";
import {
  sanitizePhoneNumber,
  isPhoneValidLocal,
} from "../../../../../components/amountbox/utils/PhoneUtils";
import {
  SERVICE_PROVIDER_ICONS,
  SERVICE_PROVIDER_NAMES,
} from "../../../../transactions/components/TransactionFilterMap";
import {
  normalizeMobileDataItems,
  buildNormalizedItem,
  createHandleDataPayment,
} from "../utils/mobileDataUtils";
import { normalizeProvider } from "../hooks/useMobileDataBundles";
import FontSizes from "../../../../../constants/FontSize";
import { normalizedRecomData } from "../mobile_gift/utils/recomDataUtils";
import AnimatedHeight from "../../../../../components/animations/AnimateHeight";
import ThemedScrolled from "../../../../../components/themedui/ThemedScrolled";
import Shortads from "../../../../../components/ads/Shortads";
import MoreServBtn from "../../../../../components/moreservicebox/MoreServBtn";
import MoreService from "../../../../../../assets/data/MoreServices.json";
import Spacer from "../../../../../components/themedui/Spacer";
import RecomendedMobileData from "../mobile_gift/RecomendedMobileData";
import { ModalActions } from "../../../../../components/customBottmSheet/utils/ModalActions";

const LoadMobileData = () => {
  const dispatch = useDispatch();

  const navigation = useNavigation();
  const [showRecentModal, setShowRecentModal] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [showMoreBtn, setShowMoreBtn] = useState(false);

  const [inputValue, setInputValue] = useState("");
  const [errorVisible, setErrorVisible] = useState(false);

  const loaderHideTimerRef = useRef(null);
  const MIN_LOADER_MS = 300;

  // provider list
  const providerList = Object.entries(SERVICE_PROVIDER_ICONS).map(
    ([key, icon]) => ({
      id: key,
      name: SERVICE_PROVIDER_NAMES[key] || key,
      icon,
    })
  );

  // default operator to first provider if available
  const [operatorToFetch, setOperatorToFetch] = useState(
    providerList[0]?.id ?? null
  );

  const showLoader = (dbg = false) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    try {
      const state = navigation.getState();
      const topRoute = state?.routes?.[state.routes.length - 1]?.name;

      if (
        topRoute === "LoaderScrn" &&
        navigation.canGoBack &&
        navigation.canGoBack()
      ) {
        navigation.goBack();
      } else {
        console.debug("[hideLoader] top route is not LoaderScrn, skip goBack");
      }
    } catch (e) {
      console.warn("hideLoader navigation.goBack failed", e);
    }
  };

  // cleanup hide timer on unmount
  useEffect(() => {
    return () => {
      if (loaderHideTimerRef.current) {
        clearTimeout(loaderHideTimerRef.current);
        loaderHideTimerRef.current = null;
      }
    };
  }, []);

  // call the bundles hook here in parent
  const { bundles, loading: bundlesLoading } =
    useMobileDataBundles(operatorToFetch);

  useEffect(() => {
    if (bundlesLoading) {
      InteractionManager.runAfterInteractions(() => {
        setTimeout(() => {
          if (bundlesLoading) showLoader();
        }, 150);
      });
    } else {
      hideLoader();
      setShowMoreBtn(true);
    }
  }, [bundlesLoading]);

  const handleDataPayment = useMemo(
    () =>
      createHandleDataPayment({
        dispatch,
        setMobileDataDetailsAction: setMobileDataDetails,
        navigation,
        parseAmount,
        calculateSpringCash,
        normalizeProvider,
        normalizeMobileDataItems,
        normalizedRecomData,
        getInputValue: () => inputValue,
        getOperatorToFetch: () => operatorToFetch,
        buildNormalizedItemFn: buildNormalizedItem,
      }),
    [
      dispatch,
      navigation,
      parseAmount,
      calculateSpringCash,
      normalizeProvider,
      normalizeMobileDataItems,
      normalizedRecomData,
      inputValue,
      operatorToFetch,
    ]
  );

  const handleMobileDataPayment = useCallback(
    (planItem, mobilePhone, mobileProvider) =>
      handleDataPayment({
        source: "catalog",
        item: planItem,
        phone: mobilePhone,
        provider: mobileProvider,
      }),
    [handleDataPayment]
  );

  const handleRecomDataPress = useCallback(
    (item) => {
      const cleaned = sanitizePhoneNumber(inputValue ?? "");

      if (!isPhoneValidLocal(cleaned)) {
        setErrorVisible(true);
        setShowRecentModal(false);
        return;
      }

      // proceed only if valid
      handleDataPayment({ source: "recom", item, phone: cleaned });
    },
    [handleDataPayment, inputValue, setErrorVisible, setShowRecentModal]
  );

  const handleConfirmPress = useCallback(
    (item, phone, provider) => {
      const raw = phone ?? inputValue ?? "";
      const cleaned = sanitizePhoneNumber(raw);
      if (!isPhoneValidLocal(cleaned)) {
        setErrorVisible(true);
        setShowRecentModal(false);
        return;
      }

      handleDataPayment({
        source: "catalog",
        item,
        phone: cleaned,
        provider,
      });
    },
    [handleDataPayment, inputValue, setErrorVisible, setShowRecentModal]
  );

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        setShowContent(true);
      }, 150);

      setTimeout(() => {
        setShowMoreBtn(true);
      }, 400);
    });

    return () => task.cancel();
  }, []);

  const openBundleModal = (item, provider = null) => {
    const actionId = `data_bottom_${Date.now()}`;

    ModalActions[actionId] = {
      onConfirm: async () => {
        // sanitize phone number directly
        const cleaned = sanitizePhoneNumber(inputValue ?? "");

        setTimeout(async () => {
          try {
            await new Promise((res) => setTimeout(res, MIN_LOADER_MS));

            await handleMobileDataPayment(item, cleaned, provider);
          } catch (err) {
            console.warn("handleMobileDataPayment ERROR:", err);
          } finally {
            if (ModalActions && ModalActions[actionId]) {
              delete ModalActions[actionId];
            }
          }
        }, 200);

        return true;
      },

      onCancel: async () => {
        if (ModalActions && ModalActions[actionId])
          delete ModalActions[actionId];
      },

      closeSheet: () => Promise.resolve(),
      closeAndGoBack: () => Promise.resolve(),
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps: {
        sheetTitle: item?.title ?? "",
        sheetDescription: item?.description ?? "",
        subtitle: item?.cashback ?? "",
        singleBtn: true,
        confirmText: "Buy Now",
        titleFontSize: FontSizes.md,
        descriptionFontSize: FontSizes.xs,
        primaryIsConfirm: true,
      },
      sheetHeight: 250,
      dbg: false,
      dbgOut: true,
    });
  };

  return (
    <>
      <ThemedScrolled keyboardShouldPersistTaps="always">
        <View style={[GlobalStyles.allContainer, { flex: 1 }]}>
          <Shortads
            onPress={() => navigation.navigate("Airtime")}
            imageUrl="https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/6848e25d00300cf5a1c9/view?project=67ffd77c0006f3f6290a&mode=admin"
            style={{ height: 50 }}
          />
          {showContent && (
            <AnimatedHeight style={[GlobalStyles.containerBox]}>
              <DataBundles
                onExposeData={(data) => {}}
                inputValue={inputValue}
                setInputValue={setInputValue}
                errorVisible={errorVisible}
                setErrorVisible={setErrorVisible}
                showRecentModal={showRecentModal}
                setShowRecentModal={setShowRecentModal}
                onMobileDataPress={handleMobileDataPayment}
                onConfirmPress={handleConfirmPress}
                bundles={bundles}
                bundlesLoading={bundlesLoading}
                onProviderChange={(newProviderId) =>
                  setOperatorToFetch(newProviderId)
                }
                onRequestBundleBuy={openBundleModal}
              />

              <Spacer height={15} />
              {operatorToFetch === "MTN" && (
                <RecomendedMobileData onRecomPress={handleRecomDataPress} />
              )}
              <Spacer height={15} />
              <MoreServBtn
                sectionTitle="More Services"
                animateIn={showMoreBtn}
                showRecentModal={showRecentModal}
                setShowRecentModal={setShowRecentModal}
                services={MoreService["Data"]}
              />
            </AnimatedHeight>
          )}
        </View>
      </ThemedScrolled>
    </>
  );
};

const styles = StyleSheet.create({
  bannerAds: {
    width: "100%",
    height: 50,
    borderTopLeftRadius: spacing.pH10,
    borderTopRightRadius: spacing.pH10,
  },
  loaderWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default LoadMobileData;
