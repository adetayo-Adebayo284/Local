import React, { useState, useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  StyleSheet,
  TextInput,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  InteractionManager,
} from "react-native";

import { GlobalStyles, Colors } from "../../constants/Colors";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import StepProgress from "../../components/steps/StepProgress";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import LocationSelector from "../../components/menu/location/LocationSelector ";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedDivider from "../../components/themedui/ThemedDivider";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import { LOCATION_JSON } from "../../lib/constant";
import AnimatedEntryView from "../../components/animations/AnimatedEntryView";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import PoliticalStatus from "./political/PoliticalStatus";
import errorAnimation from "../../../assets/animations/noteErr.json";
import politicalData from "../../../assets/data/political.json";
import { useUser } from "../../context/user/usercontext/UserContext";

import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";
const SignAddress = () => {
  const navigation = useNavigation();
  const theme = useThemeColors();
  const scrollRef = useRef();

  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedLga, setSelectedLga] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [address, setAddress] = useState("");
  const [isPep, setIsPep] = useState(false);
  const [politicalPeriod, setPoliticalPeriod] = useState("current");
  const [positionHeld, setPositionHeld] = useState(null);
  const [politicalTitle, setPoliticalTitle] = useState(null);

  const { setUserProfile } = useUser();

  // ERROR SHEET — smooth, no warning
  const showErrorSheet = (message) => {
    const actionId = `err_${Date.now()}`;
    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      sheetHeight: 340,
      contentProps: {
        sheetTitle: "Note",
        sheetDescription: message,
        lottieSource: errorAnimation,
        showLottie: true,
        lottieStyle: { width: 80, height: 80 },
        singleBtn: true,
        confirmText: "Okay",
        textAlign: "center",
      },
    });
  };

  const openLocationPicker = ({
    title,
    data,
    keyExtractor,
    itemTitleKey = "name",
    selectedId,
    onSelect,
  }) => {
    const actionId = `pick_${Date.now()}`;

    ModalActions[actionId] = {
      onSelect: async (item) => {
        onSelect(item);
        await ModalActions[actionId]?.closeAndGoBack?.();
      },
    };

    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      sheetHeight: 610,
      contentProps: {
        sheetTitle: title,
        sheetBtn: false,
        listProps: {
          data,
          keyExtractor:
            keyExtractor || ((item) => item.name || item.id || item),
          itemTitleKey,
          selectedId,
          showRadio: true,
          closeDelay: 200, // THIS IS THE MAGIC — you see the selection!
          onSelect: (item) => {
            ModalActions[actionId]?.onSelect?.(item);
          },
        },
      },
    });
  };

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch(LOCATION_JSON);
        const json = await response.json();
        setStates(json.states);
      } catch (err) {
        showErrorSheet("Unable to load location data. Please try again.");
      }
    };
    fetchLocations();
  }, []);

  useEffect(() => {
    setPoliticalTitle(positionHeld);
  }, [positionHeld]);

  const showLoader = () => navigation.navigate("LoaderScrn", { dbg: true });
  const hideLoader = () => navigation.canGoBack() && navigation.goBack();

  const handleNext = () => {
    Keyboard.dismiss();
    const trimmed = address.trim();
    showLoader();
    setTimeout(() => {
      setUserProfile((prev) => ({
        ...prev,
        state: selectedState?.name || "",
        lga: selectedLga?.name || "",
        city: selectedCity || "",
        address: trimmed,
        politicalExposed: isPep,
        politicalPeriod: isPep ? politicalPeriod : "",
        politicalTitle: isPep ? politicalTitle : "",
      }));
      hideLoader();
      setTimeout(() => navigation.navigate("SignOccupatn"), 300);
    }, 1500);
  };

  const safeOpen = (cb) => {
    Keyboard.dismiss();
    InteractionManager.runAfterInteractions(cb);
  };

  return (
    <>
      <StepProgress currentStep={6} totalSteps={9} size={35} strokeWidth={3} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        <Spacer height={15} />
        <ThemedScrolled style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
          <AnimatedEntryView from="top" delay={30}>
            <ThemedView style={GlobalStyles.allContainer}>
              <HeaderlogoTitle
                title="Enter your address"
                contentPrefix="Please enter full details of your current address "
              />
              <Spacer height={25} />
              <ThemedCard style={styles.formSection}>
                {/* STATE */}
                <ThemedText style={styles.label}>State</ThemedText>
                <LocationSelector
                  label="State"
                  value={selectedState ? selectedState.name : "Choose a state"}
                  highlightSelected
                  onPress={() =>
                    safeOpen(() =>
                      openLocationPicker({
                        title: "Select State",
                        data: states,
                        keyExtractor: (item) => item.name,
                        selectedId: selectedState?.name,
                        onSelect: (item) => {
                          setSelectedState(item);
                          setSelectedLga(null);
                          setSelectedCity(null);
                        },
                      })
                    )
                  }
                />

                {/* LGA */}
                <ThemedText style={styles.label}>LGA/Area</ThemedText>
                <LocationSelector
                  label="LGA/Area"
                  value={selectedLga ? selectedLga.name : "Choose an LGA"}
                  highlightSelected
                  onPress={() =>
                    safeOpen(() => {
                      if (!selectedState)
                        return showErrorSheet("Please select a state first.");
                      openLocationPicker({
                        title: "Select LGA",
                        data: selectedState.lgas || [],
                        keyExtractor: (item) => item.name,
                        selectedId: selectedLga?.name,
                        onSelect: (item) => {
                          setSelectedLga(item);
                          setSelectedCity(null);
                        },
                      });
                    })
                  }
                />

                {/* CITY */}
                <ThemedText style={styles.label}>City</ThemedText>
                <LocationSelector
                  label="City"
                  value={selectedCity || "Choose a city"}
                  highlightSelected
                  onPress={() =>
                    safeOpen(() => {
                      if (!selectedState)
                        return showErrorSheet("Please select a state first.");
                      if (!selectedLga)
                        return showErrorSheet("Please select an LGA first.");
                      openLocationPicker({
                        title: "Select City",
                        data: selectedLga.cities.map((city) => ({
                          name: city,
                        })),
                        keyExtractor: (item) => item.name,
                        selectedId: selectedCity,
                        onSelect: (item) => setSelectedCity(item.name),
                      });
                    })
                  }
                />

                {/* ADDRESS */}
                <ThemedText style={styles.label}>Address Details</ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="e.g., 20 Emmy Street"
                  placeholderTextColor="#9e98b3"
                  selectionColor={theme.constColor}
                  value={address}
                  onChangeText={(text) =>
                    setAddress(text.replace(/[^a-zA-Z0-9.,\s]/g, ""))
                  }
                
                />
                <ThemedDivider width="100%" />
              </ThemedCard>

              <Spacer height={10} />
              <PoliticalStatus
                isPep={isPep}
                politicalPeriod={politicalPeriod}
                positionHeld={positionHeld}
                onPepChange={(val) => {
                  setIsPep(val);
                  if (!val) {
                    setPoliticalPeriod("current");
                    setPositionHeld(null);
                  }
                }}
                onPoliticalPeriodChange={setPoliticalPeriod}
                onPressPosition={() =>
                  isPep &&
                  safeOpen(() =>
                    openLocationPicker({
                      title: "Select Political Position",
                      data: politicalData.map((p) => ({ name: p })),
                      selectedId: positionHeld,
                      onSelect: (item) => setPositionHeld(item.name),
                    })
                  )
                }
              />
              <Spacer />
            </ThemedView>
          </AnimatedEntryView>
        </ThemedScrolled>
      </KeyboardAvoidingView>

      <ThemedView style={{ height: 70, justifyContent: "center" }}>
        <ThemedBtn
          title="Next"
          width="90%"
          disabled={
            !selectedState ||
            !selectedLga ||
            !selectedCity ||
            address.trim().length === 0 ||
            (isPep && !positionHeld)
          }
          onPress={handleNext}
          style={styles.fixedBtn}
        />
      </ThemedView>
    </>
  );
};

const styles = StyleSheet.create({
  formSection: {
    width: "100%",
    flexDirection: "column",
    gap: 10,
    padding: spacing.pH10,
    borderRadius: 10,
  },
  label: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  input: {
    borderBottomColor: Colors.gray,
    paddingVertical: 10,
  },
  fixedBtn: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    zIndex: 10,
  },
});

export default SignAddress;
