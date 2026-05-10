import React, { useState, useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  StyleSheet,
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
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedDivider from "../../components/themedui/ThemedDivider";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import { OCCUPATION_JSON } from "../../lib/constant";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import errorAnimation from "../../../assets/animations/noteErr.json";
import { useUser } from "../../context/user/usercontext/UserContext";

// CRITICAL: Import ModalActions
import { ModalActions } from "../../components/customBottmSheet/utils/ModalActions";

const SignOccupatn = () => {
  const navigation = useNavigation();

  const [sourceOfIncome, setSourceOfIncomeList] = useState([]);
  const [occupation, setOccupationList] = useState([]);
  const [annualIncome, setAnnualIncomeList] = useState([]);
  const [selectedSourceOfIncome, setSelectedSourceOfIncome] = useState("");
  const [selectedOccupation, setSelectedOccupation] = useState("");
  const [selectedAnnualIncome, setSelectedAnnualIncome] = useState("");

  const { setUserProfile } = useUser();

  // ERROR SHEET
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

  // REUSABLE LIST PICKER — SAME AS SIGNADDRESS & COUNTRY PICKER
  const openListPicker = ({ title, data, selectedValue, onSelect }) => {
    const actionId = `pick_${Date.now()}`;

    ModalActions[actionId] = {
      onSelect: async (item) => {
        onSelect(item.name);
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
          keyExtractor: (item) => item.name,
          itemTitleKey: "name",
          selectedId: selectedValue,
          showRadio: true,
          closeDelay: 200,
          onSelect: (item) => {
            ModalActions[actionId]?.onSelect?.(item);
          },
        },
      },
    });
  };

  const safeOpen = (cb) => {
    Keyboard.dismiss();
    InteractionManager.runAfterInteractions(cb);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(OCCUPATION_JSON);
        const json = await res.json();

        setSourceOfIncomeList(json.sourceOfIncome.map((i) => ({ name: i })));
        setOccupationList(json.occupation.map((i) => ({ name: i })));
        setAnnualIncomeList(json.annualIncome.map((i) => ({ name: i })));
      } catch (err) {
        showErrorSheet("Unable to load occupation data. Please try again.");
      }
    };
    fetchData();
  }, []);

  const showLoader = () => navigation.navigate("LoaderScrn", { dbg: true });
  const hideLoader = () => navigation.canGoBack() && navigation.goBack();

  const handleNext = () => {
    Keyboard.dismiss();
    showLoader();

    setTimeout(() => {
      setUserProfile((prev) => ({
        ...prev,
        sourceOfIncome: selectedSourceOfIncome,
        occupation: selectedOccupation,
        annualIncome: selectedAnnualIncome,
      }));
      hideLoader();
      setTimeout(() => navigation.navigate("SignPasscode"), 300);
    }, 1500);
  };

  const isBtnDisabled =
    !selectedSourceOfIncome || !selectedOccupation || !selectedAnnualIncome;

  return (
    <>
      <StepProgress currentStep={7} totalSteps={9} size={35} strokeWidth={3} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Spacer height={15} />
        <ThemedScrolled style={{ flex: 1 }}>
          <ThemedView style={GlobalStyles.allContainer}>
            <HeaderlogoTitle
              title="Additional Information"
              contentPrefix="According to CBN regulations, please add your income and occupation details."
            />
            <Spacer height={25} />

            <ThemedCard style={styles.formSection}>
              {/* SOURCE OF INCOME */}
              <ThemedText style={styles.label}>Source of income</ThemedText>
              <LocationSelector
                label="Source of income"
                value={selectedSourceOfIncome || "Select source of income"}
                highlightSelected={!!selectedSourceOfIncome}
                onPress={() =>
                  safeOpen(() =>
                    openListPicker({
                      title: "Select Source of Income",
                      data: sourceOfIncome,
                      selectedValue: selectedSourceOfIncome,
                      onSelect: setSelectedSourceOfIncome,
                    })
                  )
                }
              />

              {/* OCCUPATION */}
              <ThemedText style={styles.label}>Occupation</ThemedText>
              <LocationSelector
                label="Occupation"
                value={selectedOccupation || "Select occupation"}
                highlightSelected={!!selectedOccupation}
                onPress={() =>
                  safeOpen(() =>
                    openListPicker({
                      title: "Select Occupation",
                      data: occupation,
                      selectedValue: selectedOccupation,
                      onSelect: setSelectedOccupation,
                    })
                  )
                }
              />

              {/* ANNUAL INCOME */}
              <ThemedText style={styles.label}>Annual income</ThemedText>
              <LocationSelector
                label="Annual income"
                value={selectedAnnualIncome || "Select annual income"}
                highlightSelected={!!selectedAnnualIncome}
                onPress={() =>
                  safeOpen(() =>
                    openListPicker({
                      title: "Select Annual Income",
                      data: annualIncome,
                      selectedValue: selectedAnnualIncome,
                      onSelect: setSelectedAnnualIncome,
                    })
                  )
                }
              />

              <ThemedDivider width="100%" />
            </ThemedCard>

            <Spacer height={30} />
            <ThemedBtn
              title="Next"
              width="90%"
              paddingVertical={13}
              disabled={isBtnDisabled}
              onPress={handleNext}
            />
            <Spacer />
          </ThemedView>
        </ThemedScrolled>
      </KeyboardAvoidingView>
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
});

export default SignOccupatn;
