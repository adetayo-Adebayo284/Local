import React, {
  useRef,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  View,
  FlatList,
  Dimensions,
  Animated,
  Keyboard,
  Platform,
  TouchableWithoutFeedback,
} from "react-native";

import { useThemeColors } from "../../../../../context/useThemeColors";
import { useAnimatedHeight } from "./useAnimatedHeight";
import { ModalActions } from "../../../../../components/customBottmSheet/utils/ModalActions";

import styles, {
  CONTAINER_PADDING,
  rowHeight,
} from "../styles/DataBundleStyle";

const { width: screenWidth } = Dimensions.get("window");
import { useUser } from "../../../../../context/user/usercontext/UserContext";
import { Colors } from "../../../../../constants/Colors";
import {
  sanitizePhoneNumber,
  DetectServiceProvider,
  FormatPhoneNum,
} from "../../../../../components/amountbox/utils/PhoneUtils";

import {
  useProviderAutoDetect,
  useDetectOnInputMount,
  handleInputChange,
} from "../../../../../components/serviceprovider/hooks/ServiceProvdHooks";
import { useNavigation } from "@react-navigation/native";
import {
  SERVICE_PROVIDER_ICONS,
  SERVICE_PROVIDER_NAMES,
} from "../../../../transactions/components/TransactionFilterMap";
import { useSelector } from "react-redux";
import { selectWalletBalance } from "../../../../../Redux/store/walletSlice";
import { AmountFormat } from "../../../../../components/amountbox/utils/PhoneUtils";
import AmountHeaderTwo from "../../../../../components/amountbox/AmountHeaderTwo";
import Spacer from "../../../../../components/themedui/Spacer";
import ThemedCard from "../../../../../components/themedui/ThemedCard";
import AmountHeader from "../../../../../components/amountbox/AmountHeader";
import DataBundleTabs from "./DataBundleTabs";
import DataBundleGrid from "./DataBundleGrid";
import useBackHandler from "../../../../../hooks/useBackHandler";
import GlobalInputBx from "../../../../../components/input/GlobalInputBx";
import useAppBackgroundEffect from "../../../../../hooks/useAppBackgroundEffect";
import RecentNum from "../../../../../components/input/RecentNum";
import recentNumbersData from "../../../../../../assets/data/RecentNum.json";
import ClearInputBtn from "../../../../../components/input/ClearInputBtn";
import serviceProviderData from "../../../../../../assets/data/ServiceProvider.json";

const CONTENT_PAD = 15;
const GAP = 10;

const DataBundles = ({
  onExposeData,
  showRecentModal,
  setShowRecentModal,
  onMobileDataPress,
  onConfirmPress,
  onRequestBundleBuy,
  inputValue,
  setInputValue,
  errorVisible,
  setErrorVisible,
  bundles,
  bundlesLoading,
  onProviderChange,
}) => {
  const theme = useThemeColors();
  const navigation = useNavigation();
  const walletBalance = useSelector(selectWalletBalance);
  const flatRef = useRef(null);
  const tabsScrollFnRef = useRef(null);
  const [activeTab, setActiveTab] = useState(0);
  const [pageWidth, setPageWidth] = useState(
    Math.max(screenWidth - CONTAINER_PADDING * 2, 320)
  );
  const [containerHeight, setContainerHeight] = useState(0);
  const [tabList, setTabList] = useState([]);
  const category = "data";

  // provider modal + context ref to share with parent
  const providerContext = React.useRef({
    serviceProviders: [],
    activeId: null,
    handleProviderSelect: () => {},
  });

  const { userProfile } = useUser();

  // UI state
  const [isFocused, setIsFocused] = useState(false);
  const [hasUserEdited, setHasUserEdited] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [filteredNumbers, setFilteredNumbers] = useState([]);
  const [modalMode, setModalMode] = useState("providers");
  const [modalItem, setModalItem] = useState(null);

  const providerList = useMemo(
    () =>
      Object.entries(SERVICE_PROVIDER_ICONS).map(([key, icon]) => ({
        id: key,
        name: SERVICE_PROVIDER_NAMES[key] || key,
        icon,
      })),
    []
  );

  const serviceProviders = useMemo(
    () =>
      serviceProviderData.map((provider) => ({
        ...provider,
        src:
          SERVICE_PROVIDER_ICONS[provider.id] ||
          require("../../../../../../assets/images/iconlist/default_op.png"),
      })),
    []
  );

  const [activeId, setActiveId] = useState(
    providerList.length > 0 ? providerList[0].id : null
  );

  // Expose providerContext to provider modal; keep it updated
  useEffect(() => {
    providerContext.current = {
      serviceProviders,
      activeId,
      handleProviderSelect,
    };
    // also notify parent if they want the data
    onExposeData?.({
      serviceProviders,
      activeId,
      handleProviderSelect,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceProviders, activeId]);

  // ensure initial selectedProvider is set from serviceProviders (first)
  useEffect(() => {
    if (!selectedProvider && serviceProviders && serviceProviders.length > 0) {
      setSelectedProvider(serviceProviders[0]);
      setActiveId(serviceProviders[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceProviders]);

  // Normalize bundles coming from the hook into an object like { Daily: [...], Weekly: [...], Monthly: [...], operatorName: 'MTN' }
  // This handles three variants:
  //  - hook returns an object already grouped by category (preferred)
  //  - hook returns an array of items -> will be exposed under "All" tab
  //  - bundles is empty/null -> empty object

  const bundlesObj = useMemo(() => {
    if (!bundles) return {};
    if (Array.isArray(bundles)) {
      return {
        All: bundles,
        operatorName: bundles.operatorName ?? selectedProvider?.name ?? "",
      };
    }
    // already an object (grouped)
    return bundles;
  }, [bundles, selectedProvider]);

  // helper to get bundles for a provider (keeps same signature you used elsewhere)
  // always return the normalized bundles object (don't depend on prov)
  const getBundlesForProvider = (prov) => {
    return bundlesObj || {};
  };
  // update tabs whenever fetched bundles OR selected provider changes
  useEffect(() => {
    const keys = Object.keys(bundlesObj).filter((k) => k !== "operatorName");
    setTabList(keys.length ? keys : ["All"]);
    setActiveTab(0);
  }, [bundlesObj, selectedProvider]);

  useEffect(() => {
    const bundlesFor = getBundlesForProvider();
    const activeKey = tabList[activeTab];
    const contentLength = Array.isArray(bundlesFor[activeKey])
      ? bundlesFor[activeKey].length
      : 0;
    const columns = pageWidth < 350 ? 2 : 3;
    const rows = Math.max(1, Math.ceil(contentLength / columns));
    setContainerHeight(rows * rowHeight);
  }, [activeTab, tabList, bundlesObj, pageWidth]);

  const dataLength = (() => {
    const bundlesFor = getBundlesForProvider();
    const activeKey = tabList[activeTab];
    return Array.isArray(bundlesFor[activeKey])
      ? bundlesFor[activeKey].length
      : 0;
  })();

  const heightAnim = useAnimatedHeight(dataLength, activeTab);

  const columns = pageWidth < 350 ? 2 : 3;
  const cardWidth = Math.floor(
    (pageWidth - CONTENT_PAD * 2 - GAP * (columns - 1)) / columns
  );

  const handleTabPress = (index) => {
    setActiveTab(index);
    if (flatRef.current) {
      flatRef.current.scrollToOffset({
        offset: index * pageWidth,
        animated: true,
      });
    }
  };

  // Callback to receive tab scroll fn from tab component
  const onTabScroll = useCallback((scrollToIndexFn) => {
    tabsScrollFnRef.current = scrollToIndexFn;
  }, []);

  const onContentMomentumEnd = useCallback(
    (e) => {
      const offsetX = e.nativeEvent.contentOffset.x || 0;
      const index = Math.round(offsetX / pageWidth);

      if (index !== activeTab) setActiveTab(index);

      if (typeof tabsScrollFnRef.current === "function") {
        try {
          tabsScrollFnRef.current(index, true);
        } catch (err) {
          // ignore
        }
      }
    },
    [pageWidth, activeTab]
  );

  const clearInput = () => {
    setInputValue("");
    setHasUserEdited(false);
    setShowRecentModal(true);
  };

  useBackHandler([
    {
      condition: showRecentModal,
      handler: () => setShowRecentModal(false),
    },
  ]);

  useAppBackgroundEffect(() => {
    setShowRecentModal(false);
  });

  const handleProviderSelect = useCallback(
    (provider) => {
      setSelectedProvider(provider);
      setActiveId(provider.id);

      if (typeof onProviderChange === "function") {
        onProviderChange(provider.id);
      }

      onExposeData?.({
        serviceProviders,
        activeId: provider.id,
        handleProviderSelect,
      });
      Keyboard.dismiss();
    },
    [onProviderChange, onExposeData, serviceProviders]
  );

  // input auto-detect hooks
  useProviderAutoDetect(
    userProfile,
    hasUserEdited,
    setInputValue,
    serviceProviders,
    setSelectedProvider,
    handleProviderSelect,
    setActiveId
  );

  useDetectOnInputMount(
    inputValue,
    serviceProviders,
    setSelectedProvider,
    handleProviderSelect
  );

  //ONCHANGETEXT
  const handleInputChangeText = useCallback(
    (text) => {
      const cleaned = sanitizePhoneNumber(text);
      handleInputChange(
        cleaned,
        setInputValue,
        setHasUserEdited,
        setShowRecentModal,
        serviceProviders,
        setSelectedProvider,
        setActiveId,
        handleProviderSelect,
        recentNumbersData[category],
        setFilteredNumbers
      );
      setErrorVisible(false);
      const recentArr = Array.isArray(recentNumbersData?.[category])
        ? recentNumbersData[category]
        : [];
      const typedMatchesRecent = recentArr.some((r) => {
        const recentClean = (r?.number ?? "").replace(/\s+/g, "");
        return recentClean.length > 0 && recentClean === cleaned;
      });
      if (typedMatchesRecent) setShowRecentModal(false);
    },
    [
      serviceProviders,
      handleProviderSelect,
      setInputValue,
      setHasUserEdited,
      setShowRecentModal,
      setErrorVisible,
      setFilteredNumbers,
    ]
  );

  const isPhoneValid = useCallback((value) => {
    const digitsOnly = (value ?? "").toString().replace(/[^\d]/g, "");
    return digitsOnly.length >= 11;
  }, []);

  // replace your old handleBundlePress with this:
  const handleBundlePress = useCallback(
    (bundleItem) => {
      Keyboard.dismiss();
      const cleaned = sanitizePhoneNumber(inputValue ?? "");

      // Validate phone before proceeding
      if (!isPhoneValid(cleaned)) {
        setErrorVisible(true);
        setShowRecentModal(false);
        return;
      }
      //PROCEED WITH ACTION
      onMobileDataPress(
        bundleItem,
        cleaned,
        selectedProvider || DetectServiceProvider(cleaned, serviceProviders)
      );
    },
    [
      onMobileDataPress,
      inputValue,
      selectedProvider,
      serviceProviders,
      isPhoneValid,
      setErrorVisible,
      setShowRecentModal,
    ]
  );

  const openProviderPicker = () => {
    const actionId = `pick_provider_${Date.now()}`;

    ModalActions[actionId] = {
      onSelect: async (item) => {
        try {
          providerContext.current.handleProviderSelect?.(item);
        } catch (e) {
          console.warn("provider select handler error", e);
        }
        try {
          await ModalActions[actionId]?.closeAndGoBack?.();
        } catch (e) {}
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      contentProps: {
        sheetTitle: "Select Provider",
        sheetDescription: "Choose your Data provider",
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

  // const handleLabelPress = useCallback(
  //   (item) => {
  //     if (!item?.labelIcon) return;
  //     if (typeof onRequestBundleBuy === "function") {
  //       setShowRecentModal(false);
  //       setErrorVisible(false);
  //       onRequestBundleBuy(item, selectedProvider);
  //       return;
  //     }
  //     setModalItem(item);
  //     setModalMode("bottomContent");
  //     setShowRecentModal(false);
  //     providerModalRef.current?.show?.();
  //   },
  //   [onRequestBundleBuy, selectedProvider, setShowRecentModal, setErrorVisible]
  // );

  const handleLabelPress = useCallback(
    (item) => {
      if (!item?.labelIcon) return;
      if (typeof onRequestBundleBuy === "function") {
        const cleaned = sanitizePhoneNumber(inputValue ?? "");
        // use same validation as handleBundlePress
        if (!isPhoneValid(cleaned)) {
          setErrorVisible(true);
          setShowRecentModal(false);
          return;
        }
        setShowRecentModal(false);
        setErrorVisible(false);
        onRequestBundleBuy(item, selectedProvider, cleaned);
        return;
      }
      setModalItem(item);
      setModalMode("bottomContent");
      setShowRecentModal(false);
      providerModalRef.current?.show?.();
    },
    [
      onRequestBundleBuy,
      inputValue,
      selectedProvider,
      setShowRecentModal,
      setErrorVisible,
      setModalItem,
      setModalMode,
    ]
  );

  return (
    <>
      <TouchableWithoutFeedback
        onPressIn={() => {
          if (showRecentModal) {
            setShowRecentModal(false);
            Keyboard.dismiss();
          }
        }}
        accessible={false}
      >
        <View style={{ flex: 1 }}>
          <ThemedCard style={styles.container}>
            <AmountHeader title="Mobile Number" />
            <Spacer height={15} />

            <GlobalInputBx
              keyboardType={Platform.OS === "ios" ? "phone-pad" : "numeric"}
              returnKeyType="done"
              maxLength={13}
              placeholder="0XX XXXX XXXX"
              placeholderTextColor={theme.gray}
              autoComplete="off"
              autoCorrect={false}
              showCountryCode={false}
              showFlag={true}
              showDivider={true}
              showDrp={true}
              flagImage={
                selectedProvider?.src ||
                require("../../../../../../assets/images/iconlist/default_op.png")
              }
              flagWidth={30}
              flagHeight={30}
              imagePress={true}
              imageOnPress={() => {
                openProviderPicker();
              }}
              textContentType="none"
              importantForAutofill="no"
              value={FormatPhoneNum(inputValue)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChangeText={handleInputChangeText}
              padding={0}
              errorMessage="Please enter a 11 digit mobile number"
              errorTextColor={Colors.warning}
              errorVisible={errorVisible}
              showBeneficiaryIcon={true}
              beneficiaryPress={() => {
                console.log("Active");
              }}
            />

            {showRecentModal && (
              <RecentNum
                inputValue={inputValue}
                recentList={recentNumbersData[category]}
                userMobile={userProfile?.mobile}
                onSelectNumber={(selectedNum) => {
                  const cleaned = sanitizePhoneNumber(selectedNum);
                  setInputValue(cleaned);

                  const matched = DetectServiceProvider(
                    cleaned,
                    serviceProviders
                  );
                  if (matched) {
                    setSelectedProvider(matched);
                    setActiveId(matched.id);
                  }

                  setShowRecentModal(false);
                  Keyboard.dismiss();
                }}
                showDropdown={showRecentModal}
                setActiveId={setActiveId}
              />
            )}

            {isFocused && inputValue.length > 0 && (
              <ClearInputBtn onPress={clearInput} />
            )}

            <Spacer height={10} />

            <AmountHeaderTwo
              leftTitle="Data Bundles"
              rightTitle={`Balance: ${AmountFormat(walletBalance)}`}
              rightGray={true}
            />
            <Spacer height={15} />

            <View
              onLayout={(e) => {
                const w = Math.round(e.nativeEvent.layout.width);
                if (w && w !== pageWidth) setPageWidth(w);
              }}
            >
              <>
                <DataBundleTabs
                  tabList={tabList}
                  activeTab={activeTab}
                  onTabPress={handleTabPress}
                  onTabScroll={onTabScroll}
                />
                <Animated.View
                  style={{ height: heightAnim, overflow: "hidden" }}
                >
                  <FlatList
                    ref={flatRef}
                    data={tabList}
                    horizontal
                    pagingEnabled
                    snapToInterval={pageWidth}
                    snapToAlignment="start"
                    decelerationRate="fast"
                    disableIntervalMomentum={true}
                    bounces={false}
                    overScrollMode="never"
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="always"
                    keyExtractor={(t) => t}
                    getItemLayout={(_, index) => ({
                      length: pageWidth,
                      offset: pageWidth * index,
                      index,
                    })}
                    scrollEventThrottle={10}
                    onMomentumScrollEnd={onContentMomentumEnd}
                    renderItem={({ item }) => {
                      const bundlesFor =
                        getBundlesForProvider(selectedProvider);
                      const dataForTab = Array.isArray(bundlesFor[item])
                        ? bundlesFor[item]
                        : [];
                      return (
                        <View style={{ width: pageWidth }}>
                          <DataBundleGrid
                            pageWidth={pageWidth}
                            tab={item}
                            data={dataForTab}
                            onPress={handleBundlePress}
                            onLabelPress={handleLabelPress}
                          />
                        </View>
                      );
                    }}
                  />
                </Animated.View>
              </>
            </View>
          </ThemedCard>
        </View>
      </TouchableWithoutFeedback>
    </>
  );
};

export { DataBundles };
