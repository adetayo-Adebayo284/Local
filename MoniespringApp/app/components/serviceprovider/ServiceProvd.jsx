import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Image,
  Pressable,
  StyleSheet,
  Platform,
  Keyboard,
} from "react-native";

import { useThemeColors } from "../../context/useThemeColors";
import { useUser } from "../../context/UserContext";
import { Colors } from "../../constants/Colors";
import { spacing } from "../../utils/responsive/Spacing";
import { FormatPhoneNum } from "../../utils/FormatPhoneNum";
import { DetectServiceProvider } from "../../utils/DetectSerPro";

import useBackHandler from "../../hooks/useBackHandler";
import Spacer from "../themedui/Spacer";
import ThemedCard from "../themedui/ThemedCard";
import ThemedText from "../themedui/ThemedText";
import GlobalInputBx from "../input/GlobalInputBx";
import useAppBackgroundEffect from "../../hooks/useAppBackgroundEffect";
import RecentNum from "../input/RecentNum";
import AmountHeader from "../amountbox/AmountHeader";

import recentNumbersData from "../../../assets/data/RecentNum.json";
import FontSizes from "../../constants/FontSize";
import ClearInputBtn from "../input/ClearInputBtn";
import AmountBx from "../amountbox/AmountBx";
import AmountInputSection from "../amountbox/AmountInputSection";
import ThemedDivider from "../themedui/ThemedDivider";

import {
  useProviderAutoDetect,
  useDetectOnInputMount,
  handleInputChange,
} from "../../hooks/ServiceProvider/ServiceProvdHooks";

import AnimatedEntryView from "../animations/AnimatedEntryView"; // import at top

const ServiceProvd = ({
  category = "airtime",
  providerIcons,
  providerDisplayNames,
  serviceProviderData,
  amountOptionsHook,
  amountInputPlaceholder = "Enter amount",
  onSelectProvider,
  showRecentModal,
  setShowRecentModal,
}) => {
  const theme = useThemeColors();
  const { userProfile } = useUser();
  const [selectedProvider, setSelectedProvider] = useState(null);

  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [hasUserEdited, setHasUserEdited] = useState(false);
  const [amount, setAmount] = useState("");

  const providerList = Object.entries(providerIcons).map(([key, icon]) => ({
    id: key,
    name: providerDisplayNames[key] || key,
    icon,
  }));

  const [activeId, setActiveId] = useState(providerList[0].id);
  const serviceProviders = serviceProviderData.map((provider) => ({
    ...provider,
    src:
      providerIcons[provider.id] ||
      require("../../../assets/images/iconlist/default_op.png"),
  }));

  const { options: airtimeOptions } =
    amountOptionsHook?.(selectedProvider?.id) || {};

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

  useProviderAutoDetect(
    userProfile,
    hasUserEdited,
    setInputValue,
    serviceProviders,
    setSelectedProvider,
    onSelectProvider
  );

  useDetectOnInputMount(
    inputValue,
    serviceProviders,
    setSelectedProvider,
    onSelectProvider
  );


  return (
    <>
      {showRecentModal && (
        <Pressable
          style={[StyleSheet.absoluteFill, styles.overlay]}
          onPress={() => setShowRecentModal(false)}
        />
      )}

      {showRecentModal && (
        <RecentNum
          inputValue={inputValue}
          recentList={recentNumbersData[category]}
          userMobile={userProfile?.mobile}
          onSelectNumber={(selectedNum) => {
            const cleaned = selectedNum.replace(/\s+/g, "");
            setInputValue(cleaned);

            const matched = DetectServiceProvider(cleaned, serviceProviders);
            if (matched) {
              setSelectedProvider(matched);
              setActiveId(matched.id);
              onSelectProvider?.(matched);
            }

            setShowRecentModal(false);
            Keyboard.dismiss();
          }}
        />
      )}

      <ThemedCard style={styles.container}>
        <AnimatedEntryView
          from="top"
          duration={300}
          delay={0}
          waitForInteractions
        >
          <>
            <View style={styles.platforms}>
              {providerList.map((provider) => (
                <Pressable
                  key={provider.id}
                  onPress={() => {
                    const matched = serviceProviders.find(
                      (p) => p.id === provider.id
                    );
                    if (matched) handleProviderSelect(matched);
                  }}
                  style={[
                    styles.platform,
                    activeId === provider.id && styles.activePlatform,
                  ]}
                >
                  <Image source={provider.icon} style={styles.image} />
                  <ThemedText style={styles.label}>{provider.name}</ThemedText>
                </Pressable>
              ))}
            </View>

            <Spacer height={20} />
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
              textContentType="none"
              importantForAutofill="no"
              value={FormatPhoneNum(inputValue)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChangeText={(text) =>
                handleInputChange(
                  text,
                  setInputValue,
                  setHasUserEdited,
                  setShowRecentModal,
                  serviceProviders,
                  setSelectedProvider,
                  setActiveId,
                  onSelectProvider
                )
              }
              padding={0}
              showBeneficiaryIcon={true}
              beneficiaryPress={() => {
                console.log("Active");
              }}
            />
            {/* Clear Button */}
            {isFocused && inputValue.length > 0 && (
              <ClearInputBtn onPress={clearInput} />
            )}

            <ThemedCard style={styles.AmntCont}>
              <Spacer height={20} />
              <AmountHeader title="Select Amount" />
              <Spacer height={10} />
              <AmountBx options={airtimeOptions} />
              <Spacer height={10} />
              <AmountInputSection
                placeholder={amountInputPlaceholder}
                inputValue={amount}
                onChangeInput={setAmount}
                onClearInput={() => setAmount("")}
                onPressPay={(numericAmount) =>
                  console.log("Paying", numericAmount)
                }
                animateIn={true}
              />

              <ThemedDivider backgroundColor={theme.dividerpay} width="90%" />
            </ThemedCard>
          </>
        </AnimatedEntryView>
      </ThemedCard>
    </>
  );
};

export default ServiceProvd;

const styles = StyleSheet.create({
  container: {
    padding: 10,
    borderRadius: 10,
  },
  platforms: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  platform: {
    width: "25%",
    alignItems: "center",
    paddingVertical: spacing.pV6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  activePlatform: {
    borderColor: Colors.primary,
    borderWidth: 1,
  },
  image: {
    width: 30,
    height: 30,
    borderRadius: 8,
    marginBottom: 4,
  },
  label: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
  },
  userIdLabel: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  AmntCont: {
    marginBottom: spacing.pV10,
  },
});
