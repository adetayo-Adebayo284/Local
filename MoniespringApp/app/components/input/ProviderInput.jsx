import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Keyboard,
  Pressable,
  Modal,
} from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import { FormatPhoneNum } from "../../utils/FormatPhoneNum";
import { DetectServiceProvider } from "../../utils/DetectSerPro";
import useBackHandler from "../../hooks/useBackHandler";
import useAppBackgroundEffect from "../../hooks/useAppBackgroundEffect";
import ClearInputBtn from "./ClearInputBtn";
import ThemedCard from "../themedui/ThemedCard";
import ThemedGray from "../themedui/ThemedGray";
import ThemedDivider from "../themedui/ThemedDivider";
import RecentNum from "./RecentNum";

import ProvDrpdwLs from "./ProvDrpdwLs";
import { useUser } from "../../context/UserContext";

/* JSON */
import serviceProviderData from "../../../assets/data/ServiceProvider.json";

import recentNumbersData from "../../../assets/data/RecentNum.json";

const providerIcons = {
  MTN: require("../../../assets/images/iconlist/airtime_mtn.png"),
  AIR: require("../../../assets/images/iconlist/airtime_airtel.png"),
  GLO: require("../../../assets/images/iconlist/airtime_globacom.png"),
  ETI: require("../../../assets/images/iconlist/airtime_9mobile.png"),
};

// Merge the data with images
const serviceProviders = serviceProviderData.map((provider) => ({
  ...provider,
  src:
    providerIcons[provider.id] ||
    require("../../../assets/images/iconlist/default_op.png"),
}));

const ProviderInput = ({
  showRecentModal,
  setShowRecentModal,
  dropdownVisible,
  onSelectProvider,
  setDropdownVisible,
}) => {
  const theme = useThemeColors();
  const { userProfile } = useUser();
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [hasUserEdited, setHasUserEdited] = useState(false);
  const category = "airtime";

  useEffect(() => {
    if (userProfile.mobile && !hasUserEdited) {
      const cleanNum = userProfile.mobile.replace(/[^\d]/g, "").slice(0, 11);
      setInputValue(cleanNum); // update input field

      const matched = DetectServiceProvider(cleanNum, serviceProviders);
      if (matched) {
        setSelectedProvider(matched);
        onSelectProvider?.(matched);
      }
    }
  }, [userProfile.mobile]);

  const clearInput = () => {
    setInputValue("");
    setHasUserEdited(false);
    setShowRecentModal(true);
  };

  // Handle back button on Android
  useBackHandler([
    {
      condition: dropdownVisible,
      handler: () => setDropdownVisible(false),
    },
    {
      condition: showRecentModal,
      handler: () => setShowRecentModal(false),
    },
  ]);

  //App background effect

  useAppBackgroundEffect(() => {
    setShowRecentModal(false);
  });

  useEffect(() => {
    const matched = DetectServiceProvider(inputValue, serviceProviders);
    if (matched) {
      setSelectedProvider(matched);
      onSelectProvider?.(matched);
    }
  }, []);

  useEffect(() => {
    const cleanedInput = inputValue.replace(/\s+/g, "");
    const filtered = recentNumbersData[category].filter((item) =>
      item.number.replace(/\s+/g, "").includes(cleanedInput)
    );

    if (cleanedInput.length > 0 && filtered.length === 0) {
      setShowRecentModal(false);
    }
  }, [inputValue]);

  const toggleDropdown = () => {
    Keyboard.dismiss();
    setDropdownVisible(!dropdownVisible);
    setShowRecentModal(false);
  };

  const handleProviderSelect = (provider) => {
    setSelectedProvider(provider);
    onSelectProvider?.(provider);
    setDropdownVisible(false);
    Keyboard.dismiss();
  };

  return (
    <>
      {/* Overlay for Recent Numbers Modal */}
      {showRecentModal && (
        <Pressable
          style={[StyleSheet.absoluteFill, styles.overlay]}
          onPress={() => setShowRecentModal(false)}
        />
      )}

      {/* Overlay for Dropdown */}

      {showRecentModal && (
        <RecentNum
          inputValue={inputValue}
          recentList={recentNumbersData[category]}
          userMobile={userProfile.mobile}
          onSelectNumber={(selectedNum) => {
            const cleaned = selectedNum.replace(/\s+/g, "");
            setInputValue(cleaned);
            const matched = DetectServiceProvider(cleaned, serviceProviders);
            setSelectedProvider(matched);
            onSelectProvider?.(matched);
            setShowRecentModal(false);
            Keyboard.dismiss();
          }}
        />
      )}

      <ThemedCard style={styles.container}>
        <View style={styles.inputWrapper}>
          <View style={{ position: "relative", zIndex: 30 }}>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={toggleDropdown}
            >
              <Image
                source={
                  selectedProvider
                    ? selectedProvider.src
                    : require("../../../assets/images/iconlist/default_op.png")
                }
                style={styles.providerIcon}
              />
              <Image
                source={require("../../../assets/images/iconlist/input_dropdown.png")}
                style={styles.arrowDown}
              />
            </TouchableOpacity>

            {/* Dropdown Content */}
      
            <Modal
              visible={dropdownVisible}
              transparent
              animationType="none"
              onRequestClose={() => setDropdownVisible(false)}
            >
              <Pressable
                style={styles.modalOverlay}
                onPress={() => setDropdownVisible(false)}
              >
                <View style={styles.dropdownContent}>
                  <ProvDrpdwLs
                    serviceProviders={serviceProviders}
                    onSelect={handleProviderSelect}
                    theme={theme.constColor}
                  />
                </View>
              </Pressable>
            </Modal>
          </View>

          {/* Divider */}

          <ThemedDivider
            backgroundColor={theme.dividerpay}
            height={"100%"}
            width={"0.2%"}
            style={styles.divider}
          />

          {/* Input */}
          <TextInput
            style={[styles.input, { color: theme.text }]}
            keyboardType="phone-pad"
            returnKeyType="done"
            maxLength={13}
            placeholder="0XX XXXX XXXX"
            placeholderTextColor={theme.gray}
            autoComplete="off"
            autoCorrect={false}
            textContentType="none"
            importantForAutofill="no"
            selectionColor={theme.constColor}
            value={FormatPhoneNum(inputValue)}
            onFocus={() => {
              setIsFocused(true);
              setDropdownVisible(false);
            }}
            onBlur={() => setIsFocused(false)}
            onChangeText={(text) => {
              const digitsOnly = text.replace(/[^\d]/g, "").slice(0, 11);
              setInputValue(digitsOnly);
              setHasUserEdited(true);

              if (digitsOnly.length > 0) {
                setShowRecentModal(true);
              }

              const matched = DetectServiceProvider(
                digitsOnly,
                serviceProviders
              );
              if (matched) {
                setSelectedProvider(matched);
                onSelectProvider?.(matched);
                Keyboard.dismiss();
              }
            }}
          />

          {/* Clear Button */}
          {isFocused && inputValue.length > 0 && (
            <ClearInputBtn onPress={clearInput} />
          )}

          {/* Beneficiary Icon */}
          <Pressable
            style={[
              styles.beneficiaryIcon,
              { backgroundColor: theme.bgPrimary },
            ]}
          >
            <Image
              source={require("../../../assets/images/iconlist/pick_contact.png")}
              style={styles.beneficiaryIconIc}
            />
          </Pressable>
        </View>
        <ThemedDivider
          backgroundColor={theme.dividerpay}
          width="100%"
          style={{ marginTop: 10 }}
        />
      </ThemedCard>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    borderRadius: 10,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  dropdownBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 4,
  },
  arrowDown: {
    width: 14,
    height: 14,
    resizeMode: "contain",
  },
  providerIcon: {
    width: 30,
    height: 30,
    marginRight: 4,
    resizeMode: "contain",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    backgroundColor: "transparent",
  },

  divider: {
    marginHorizontal: 6,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 4,
  },
  beneficiaryIcon: {
    padding: 4,
    borderRadius: 25,
    width: 25,
    height: 25,
    marginLeft: 5,
  },
  beneficiaryIconIc: {
    width: 16,
    height: 16,
  },
});

export default ProviderInput;
