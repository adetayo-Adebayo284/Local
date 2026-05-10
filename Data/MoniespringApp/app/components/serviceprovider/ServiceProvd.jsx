import React, { useState, useMemo, useEffect } from "react";
import {
  Pressable,
  StyleSheet,
  Platform,
  Keyboard,
  Linking,
} from "react-native";
import { useNavigation } from "@react-navigation/native"; // Add this import
import { AmountFormat } from "../amountbox/utils/PhoneUtils";

import { useThemeColors } from "../../context/useThemeColors";
import { useUser } from "../../context/user/usercontext/UserContext";
import { Colors } from "../../constants/Colors";
import { spacing } from "../../utils/responsive/Spacing";
import {
  sanitizePhoneNumber,
  DetectServiceProvider,
  FormatPhoneNum,
} from "../amountbox/utils/PhoneUtils";
import {
  useProviderAutoDetect,
  useDetectOnInputMount,
  handleInputChange,
} from "./hooks/ServiceProvdHooks";
import Toast from "react-native-toast-message";

import { presentContactPicker } from "../input/hooks/contactPickerService";
import { View } from "react-native";
import GlobalInputBx from "../input/GlobalInputBx";
import useAppBackgroundEffect from "../../hooks/useAppBackgroundEffect";
import AmountHeader from "../amountbox/AmountHeader";
import recentNumbersData from "../../../assets/data/RecentNum.json";
import RecentNum from "../input/RecentNum";
import ClearInputBtn from "../input/ClearInputBtn";
import AmountBx from "../amountbox/AmountBx";
import AmountInputSection from "../amountbox/AmountInputSection";
import ThemedDivider from "../themedui/ThemedDivider";
import useBackHandler from "../../hooks/useBackHandler";
import Spacer from "../themedui/Spacer";
import ThemedCard from "../themedui/ThemedCard";
import { useSelector } from "react-redux";
import { selectWalletBalance } from "../../Redux/store/walletSlice";
import AmountHeaderTwo from "../amountbox/AmountHeaderTwo";

const ServiceProvd = ({
  category = "",
  providerIcons,
  providerDisplayNames,
  serviceProviderData,
  amountOptionsHook,
  amountInputPlaceholder = "Enter amount",
  onSelectAmountOption,
  onSelectProvider,
  showRecentModal,
  setShowRecentModal,
  onPressPay,
  onDisabledPress,
  showAmntCont = true,
  imagePress = false,
  onExposeData,
  imageOnPress = () => {},
}) => {
  const navigation = useNavigation();
  const theme = useThemeColors();
  const { userProfile } = useUser();
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [filteredNumbers, setFilteredNumbers] = useState([]);
  // add this alongside your other states
  const [errorMessage, setErrorMessage] = useState(
    "Please enter a 11 digit mobile number"
  );

  const [inputValue, setInputValue] = useState("");
  const [errorVisible, setErrorVisible] = useState(false);
  const walletBalance = useSelector(selectWalletBalance);
  const [isFocused, setIsFocused] = useState(false);
  const [hasUserEdited, setHasUserEdited] = useState(false);

  const [manualAmount, setManualAmount] = useState("");
  const [selectedAmount, setSelectedAmount] = useState(null);

  const providerList = useMemo(
    () =>
      Object.entries(providerIcons).map(([key, icon]) => ({
        id: key,
        name: providerDisplayNames[key] || key,
        icon,
      })),
    [providerIcons, providerDisplayNames]
  );

  const [activeId, setActiveId] = useState(providerList[0].id);

  const serviceProviders = useMemo(
    () =>
      serviceProviderData.map((provider) => ({
        ...provider,
        src:
          providerIcons[provider.id] ||
          require("../../../assets/images/iconlist/default_op.png"),
      })),
    [serviceProviderData, providerIcons]
  );

  const { options: airtimeOptions, loading: isLoading } =
    amountOptionsHook?.(selectedProvider?.id) || {};

  useEffect(() => {
    if (isLoading) {
      navigation.navigate("LoaderScrn", { dbg: true });
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [isLoading, navigation]);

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

  const handleProviderSelect = (provider) => {
    setSelectedProvider(provider);
    setActiveId(provider.id);
    onSelectProvider?.(provider);
    Keyboard.dismiss();
  };

  const isPhoneInvalid = (value) => {
    const digitsOnly = value.replace(/[^\d]/g, "");
    return digitsOnly.length < 11;
  };

  const handlePressPay = () => {
    if (isPhoneInvalid(inputValue)) {
      setErrorVisible(true);
      return;
    }

    const phoneNumber = sanitizePhoneNumber(inputValue);
    const numeric = Number(
      String(manualAmount || selectedAmount).replace(/[^\d]/g, "")
    );

    onPressPay?.({
      amount: numeric,
      phoneNumber,
      provider: selectedProvider,
    });
  };

  useProviderAutoDetect(
    userProfile,
    hasUserEdited,
    setInputValue,
    serviceProviders,
    setSelectedProvider,
    onSelectProvider,
    setActiveId
  );

  useDetectOnInputMount(
    inputValue,
    serviceProviders,
    setSelectedProvider,
    onSelectProvider
  );

  // Whenever providers or activeId change, expose them upward
  React.useEffect(() => {
    onExposeData?.({
      serviceProviders,
      activeId,
      handleProviderSelect,
    });
  }, [serviceProviders, activeId]);

  const handleBeneficiaryPress = async () => {
    try {
      const res = await presentContactPicker();
      console.log("presentContactPicker result:", res);

      if (!res.ok) {
        if (res.denied) {
          Toast.show({
            type: "customToast",
            text1: "Contacts permission denied",
          });
          return;
        }
        Toast.show({
          type: "customToast",
          text1: "Cannot open contact picker",
        });
        return;
      }

      if (!res.picked || (res.contacts || []).length === 0) {
        // user cancelled or didn't pick
        return;
      }

      const picked = res.contacts[0];
      const rawPhone = picked?.phone;
      if (!rawPhone) {
        Toast.show({
          type: "customToast",
          text1: "Selected contact has no phone",
        });
        return;
      }

      // sanitize and keep the number visible in input
      const cleaned = sanitizePhoneNumber(rawPhone);
      console.log("native picked phone cleaned:", cleaned);

      // Attempt to detect provider for the cleaned number
      const matched = DetectServiceProvider(cleaned, serviceProviders);

      // Invalid if too short or not matched to any provider
      const isTooShort = !cleaned || cleaned.replace(/[^\d]/g, "").length < 11;
      if (isTooShort || !matched) {
        // Keep the number visible so user can see/edit it
        setInputValue(cleaned);

        // clear provider selection (so it won't be used accidentally)
        setSelectedProvider(null);
        setActiveId(providerList?.[0]?.id ?? null);
        setErrorMessage("Invalid mobile number please check again");
        setErrorVisible(true);

        return;
      }

      // If valid, set input and select matched provider
      setInputValue(cleaned);
      setSelectedProvider(matched);
      setActiveId(matched.id);
      onSelectProvider?.(matched);
    } catch (err) {
      console.error("handleBeneficiaryPress error:", err);
      Toast.show({ type: "customToast", text1: "Contact picker failed" });
    }
  };

  return (
    <Pressable
      style={{ flex: 1 }}
      onPressIn={() => {
        Keyboard.dismiss();
        if (showRecentModal) setShowRecentModal(false);
      }}
    >
      <ThemedCard style={styles.container}>
        <AmountHeader title="Mobile Number" />
        <Spacer height={10} />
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
            require("../../../assets/images/iconlist/default_op.png")
          }
          flagWidth={30}
          flagHeight={30}
          imagePress={imagePress}
          imageOnPress={imageOnPress}
          textContentType="none"
          importantForAutofill="no"
          value={FormatPhoneNum(inputValue)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChangeText={(text) => {
            const cleaned = sanitizePhoneNumber(text);

            handleInputChange(
              cleaned,
              setInputValue,
              setHasUserEdited,
              setShowRecentModal,
              serviceProviders,
              setSelectedProvider,
              setActiveId,
              onSelectProvider,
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

            if (typedMatchesRecent) {
              setShowRecentModal(false);
            }
          }}
          errorMessage={errorMessage}
          errorTextColor={Colors.warning}
          errorVisible={errorVisible}
          padding={0}
          showBeneficiaryIcon={true}
          beneficiaryPress={handleBeneficiaryPress}
        />

        {showRecentModal && (
          <RecentNum
            inputValue={inputValue}
            recentList={
              Array.isArray(filteredNumbers) && filteredNumbers.length
                ? filteredNumbers
                : recentNumbersData[category]
            }
            userMobile={userProfile?.mobile}
            onSelectNumber={(selectedNum) => {
              // selectedNum may be string or object { name, phone, raw }
              const raw =
                typeof selectedNum === "string"
                  ? selectedNum
                  : selectedNum?.phone || selectedNum?.number || "";

              const cleaned = sanitizePhoneNumber(raw);
              if (!cleaned) {
                Toast.show({
                  type: "customToast",
                  text1: "Invalid phone selected",
                });
                return;
              }

              setInputValue(cleaned);

              const matched = DetectServiceProvider(cleaned, serviceProviders);
              if (matched) {
                setSelectedProvider(matched);
                setActiveId(matched.id);
                onSelectProvider?.(matched);
              }

              // cleanup
              setFilteredNumbers([]);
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
        {showAmntCont && (
          <ThemedCard style={styles.AmntCont}>
            <Spacer height={14} />

            <AmountHeaderTwo
              leftTitle="Select Amount"
              rightTitle={`Balance: ${AmountFormat(walletBalance)}`}
              rightGray={true}
            />

            <Spacer height={8} />
            <AmountBx
              options={airtimeOptions}
              onOptionPress={(item) => {
                setShowRecentModal(false);
                setSelectedAmount(item.amount);

                const phoneNumber = sanitizePhoneNumber(inputValue);
                if (!isPhoneInvalid(phoneNumber)) {
                  onSelectAmountOption?.({
                    amount: item.amount,
                    phoneNumber,
                    provider: selectedProvider,
                  });
                } else {
                  setErrorVisible(true);
                }
              }}
              disabled={isPhoneInvalid(inputValue)}
              onDisabledPress={() => {
                if (isPhoneInvalid(inputValue)) {
                  setErrorVisible(true);
                }
                onDisabledPress?.();
              }}
              cshbk={true}
            />

            <Spacer height={10} />
            <AmountInputSection
              placeholder={amountInputPlaceholder}
              inputValue={manualAmount}
              onChangeInput={setManualAmount}
              onClearInput={() => setManualAmount("")}
              onPressPay={handlePressPay}
              onAnyInteraction={() => setShowRecentModal(false)}
              animateIn={true}
            />

            <ThemedDivider backgroundColor={theme.dividerpay} width="90%" />
          </ThemedCard>
        )}
      </ThemedCard>
    </Pressable>
  );
};

export default ServiceProvd;

const styles = StyleSheet.create({
  container: {
    padding: spacing.pH10,
    borderRadius: 10,
  },
  AmntCont: {
    // optional: adjust padding or margin for amount card
    paddingHorizontal: spacing.pH8,
    paddingTop: spacing.pV8,
    paddingBottom: spacing.pV6,
  },
});
