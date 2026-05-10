import React, { useRef, useState, useEffect, useCallback } from "react";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { StyleSheet, TextInput, BackHandler, Keyboard } from "react-native";
import { GlobalStyles } from "../../constants/Colors";
import ThemedView from "../../components/themedui/ThemedView";
import Spacer from "../../components/themedui/Spacer";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import MainLoader from "../../components/loaders/MainLoader";
import StepProgress from "../../components/steps/StepProgress";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import LocationSelector from "../../components/menu/location/LocationSelector ";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedDivider from "../../components/themedui/ThemedDivider";
import { Colors } from "../../constants/Colors";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import BottomListModal from "../../components/modal/BottomListModal";
import { OCCUPATION_JSON } from "../../lib/constant";
import ErrCardModal from "../../components/modal/ErrCardModal";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import errorAnimation from "../../../assets/animations/exclam.json";
import { useUser } from "../../context/UserContext";

const NationPoli = () => {
  const navigation = useNavigation();
  const theme = useThemeColors();
  const hasPoppedRef = useRef(false);
  const bottomModalRef = useRef();

  const [loading, setLoading] = useState(false);

  const [sourceOfIncome, setSourceOfIncomeList] = useState([]);
  const [occupation, setOccupationList] = useState([]);
  const [annualIncome, setAnnualIncomeList] = useState([]);

  const [selectedSourceOfIncome, setSelectedSourceOfIncome] = useState(null);
  const [selectedOccupation, setSelectedOccupation] = useState(null);
  const [selectedAnnualIncome, setSelectedAnnualIncome] = useState(null);

  const [sheetData, setSheetData] = useState([]);
  const [sheetType, setSheetType] = useState("state");

  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { setUserProfile } = useUser();

  useEffect(() => {
    const fetchOccupationData = async () => {
      try {
        const res = await fetch(OCCUPATION_JSON);
        const json = await res.json();

        setSourceOfIncomeList(json.sourceOfIncome.map((i) => ({ name: i })));
        setOccupationList(json.occupation.map((i) => ({ name: i })));
        setAnnualIncomeList(json.annualIncome.map((i) => ({ name: i })));
      } catch (err) {
        setErrorMessage("Unable to load income/occupation data.");
        setErrorModalVisible(true);
      }
    };

    fetchOccupationData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (!hasPoppedRef.current) {
          hasPoppedRef.current = true;
          navigation.pop(4);
        }
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      const removeListener = navigation.addListener("beforeRemove", (e) => {
        if (!hasPoppedRef.current) {
          e.preventDefault();
          hasPoppedRef.current = true;
          navigation.pop(5);
        }
      });

      return () => {
        backHandler.remove();
        removeListener();
        hasPoppedRef.current = false;
      };
    }, [navigation])
  );

  const handleNext = () => {
    Keyboard.dismiss();
    setLoading(true);

    setTimeout(() => {
      setUserProfile((prev) => ({
        ...prev,
        sourceOfIncome: selectedSourceOfIncome,
        occupation: selectedOccupation,
        annualIncome: selectedAnnualIncome,
      }));

      navigation.navigate("SignPasscode");
    }, 1500);
  };
  const isBtnDisabled =
    !selectedSourceOfIncome || !selectedOccupation || !selectedAnnualIncome;

  return (
    <>
      <Spacer height={15} />
      <ThemedScrolled style={{ flex: 1 }}>
        <StepProgress
          currentStep={8}
          totalSteps={9}
          size={35}
          strokeWidth={3}
        />

        <ThemedView style={GlobalStyles.allContainer}>
          <HeaderlogoTitle
            title="Additional Information"
            contentPrefix="According to CBN regulations, please add your income and occupation details."
          />
          <Spacer height={25} />

          <ThemedCard style={styles.formSection}>
            <ThemedText style={styles.label}>Source of income</ThemedText>
            <LocationSelector
              label="Source of income"
              value={selectedSourceOfIncome || "Select source of income"}
              highlightSelected={!!selectedSourceOfIncome}
              onPress={() => {
                setSheetType("sourceOfIncome");
                setSheetData(sourceOfIncome);
                bottomModalRef.current?.show();
              }}
            />

            <ThemedText style={styles.label}>Occupation</ThemedText>
            <LocationSelector
              label="Occupation"
              value={selectedOccupation || "Select occupation"}
              highlightSelected={!!selectedOccupation}
              onPress={() => {
                setSheetType("occupation");
                setSheetData(occupation);
                bottomModalRef.current?.show();
              }}
            />

            <ThemedText style={styles.label}>Annual income</ThemedText>
            <LocationSelector
              label="Annual income"
              value={selectedAnnualIncome || "Select annual income"}
              highlightSelected={!!selectedAnnualIncome}
              onPress={() => {
                setSheetType("annualIncome");
                setSheetData(annualIncome);
                bottomModalRef.current?.show();
              }}
            />

            <ThemedDivider width="100%" />
          </ThemedCard>

          <Spacer />
          <ThemedBtn
            title="Next"
            width="90%"
            disabled={isBtnDisabled}
            onPress={handleNext}
          />
        </ThemedView>
      </ThemedScrolled>

      <BottomListModal
        ref={bottomModalRef}
        title={`Select ${
          sheetType.charAt(0).toUpperCase() + sheetType.slice(1)
        }`}
        data={sheetData}
        showFlag={false}
        maxHeight="60%"
        onSelect={(item) => {
          requestAnimationFrame(() => {
            if (sheetType === "sourceOfIncome") {
              setSelectedSourceOfIncome(item.name);
            }
            if (sheetType === "occupation") {
              setSelectedOccupation(item.name);
            }
            if (sheetType === "annualIncome") {
              setSelectedAnnualIncome(item.name);
            }
          });
        }}
      />

      <ErrCardModal
        visible={errorModalVisible}
        onConfirm={() => setErrorModalVisible(false)}
        description={errorMessage}
        singleBtn={true}
        singleBtnType="filled"
        confirmText="Okay"
        showImage={true}
        image={errorAnimation}
        lottieSize={{ width: 65, height: 65 }}
        allowBackdropDismiss={true}
        allowBackGestureDismiss={true}
      />

      {loading && <MainLoader visible preventBackGesture />}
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

export default NationPoli;

NationPoli;
