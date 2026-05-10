import React, { useRef, useState, useEffect, useCallback } from "react";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import {
  StyleSheet,
  TextInput,
  BackHandler,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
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
import { LOCATION_JSON } from "../../lib/constant";
import ErrCardModal from "../../components/modal/ErrCardModal";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import PoliticalStatus from "./political/PoliticalStatus";
import errorAnimation from "../../../assets/animations/exclam.json";
import politicalData from "../../../assets/data/political.json";
import { useUser } from "../../context/UserContext";

const SignAddress = () => {
  const navigation = useNavigation();
  const theme = useThemeColors();
  const hasPoppedRef = useRef(false);
  const bottomModalRef = useRef();
  const [loading, setLoading] = useState(false);
  const [states, setStates] = useState([]);
  const [lgas, setLgas] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedLga, setSelectedLga] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [sheetData, setSheetData] = useState([]);
  const [sheetType, setSheetType] = useState("state");
  const [address, setAddress] = useState("");
  const [sheetMode, setSheetMode] = useState("location");
  const [politicalPositions, setPoliticalPositions] = useState([]);

  const [isPep, setIsPep] = useState(false);
  const [politicalPeriod, setPoliticalPeriod] = useState("current");

  const [positionHeld, setPositionHeld] = useState(null);
  const [politicalTitle, setPoliticalTitle] = useState(null);

  const scrollRef = useRef();

  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { setUserProfile } = useUser();

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch(LOCATION_JSON);
        const json = await response.json();
        setStates(json.states);
      } catch (err) {
        setErrorMessage("Unable to load location data. Please try again.");
        setErrorModalVisible(true);
      }
    };

    fetchLocations();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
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
          navigation.pop(4);
        }
      });

      return () => {
        backHandler.remove();
        removeListener();
        hasPoppedRef.current = false;
      };
    }, [navigation])
  );

  useEffect(() => {
    setPoliticalPositions(politicalData); // ["President", "Governor", ...]
  }, []);

  useEffect(() => {
    setPoliticalTitle(positionHeld);
  }, [positionHeld]);

  const handleNext = () => {
    Keyboard.dismiss();

    const trimmed = address.trim();

    if (trimmed.length < 10) {
      setErrorMessage(
        "Please enter a complete address with at least 10 characters."
      );
      setErrorModalVisible(true);
      return;
    }

    setLoading(true);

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

      navigation.navigate("SignOccupatn");
    }, 1500);
  };

  return (
    <>
      <StepProgress currentStep={6} totalSteps={9} size={35} strokeWidth={3} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Spacer height={15} />
        <ThemedScrolled style={{ flex: 1 }} ref={scrollRef}>
          <ThemedView style={GlobalStyles.allContainer}>
            <HeaderlogoTitle
              title="Enter your address"
              contentPrefix="Please enter full details of your current address "
            />
            <Spacer height={25} />
            <ThemedCard style={styles.formSection}>
              {/* State */}
              <ThemedText style={styles.label}>State</ThemedText>
              <LocationSelector
                label="State"
                value={selectedState ? selectedState.name : "Choose a state"}
                highlightSelected
                onPress={() => {
                  setSheetType("state");
                  setSheetData(states); // all states
                  bottomModalRef.current?.show();
                }}
              />

              {/* LGA */}
              <ThemedText style={styles.label}>LGA/Area</ThemedText>
              <LocationSelector
                label="LGA/Area"
                value={selectedLga ? selectedLga.name : "Choose an LGA"}
                highlightSelected
                onPress={() => {
                  if (!selectedState) {
                    setErrorMessage("Please select a state first.");
                    setErrorModalVisible(true);
                    return;
                  }

                  setSheetType("lga");
                  setSheetData(selectedState.lgas);
                  bottomModalRef.current?.show();
                }}
              />

              {/* City */}
              <ThemedText style={styles.label}>City</ThemedText>
              <LocationSelector
                label="City"
                value={selectedCity ? selectedCity : "Choose a city"}
                highlightSelected
                onPress={() => {
                  if (!selectedState) {
                    setErrorMessage("Please select a state first.");
                    setErrorModalVisible(true);
                    return;
                  }

                  if (!selectedLga) {
                    setErrorMessage("Please select an LGA first.");
                    setErrorModalVisible(true);
                    return;
                  }

                  setSheetType("city");
                  setSheetData(
                    selectedLga.cities.map((city) => ({ name: city }))
                  );
                  bottomModalRef.current?.show();
                }}
              />

              {/* Address */}
              <ThemedText style={styles.label}>Address Details</ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="e.g., 20 Emmy Street"
                placeholderTextColor="#9e98b3"
                selectionColor={theme.constColor}
                value={address}
                onChangeText={(text) => {
                  const sanitized = text.replace(/[^a-zA-Z0-9.,\s]/g, "");
                  setAddress(sanitized);
                }}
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
              onPoliticalPeriodChange={(val) => {
                setPoliticalPeriod(val);
                setPositionHeld(null);
              }}
              onPressPosition={() => {
                if (isPep) {
                  setSheetType("political");
                  setSheetMode("political");
                  setSheetData(politicalPositions.map((p) => ({ name: p })));
                  bottomModalRef.current?.show();
                }
              }}
              onExpand={() => {
                setTimeout(() => {
                  scrollRef.current?.scrollToEnd({ animated: true });
                }, 300);
              }}
              onCollapse={() => {
                scrollRef.current?.scrollTo({ y: 0, animated: true });
              }}
            />

            <Spacer />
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
              if (sheetType === "state") {
                setSelectedState(item);
                setSelectedLga(null);
                setSelectedCity(null);

                setLgas(item.lgas || []);
                setCities([]);
              } else if (sheetType === "lga") {
                setSelectedLga(item);
                setCities(item.cities || []);
                setSelectedCity(null);
              } else if (sheetType === "city") {
                setSelectedCity(item.name);
              } else if (sheetType === "political") {
                setPositionHeld(item.name);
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
      </KeyboardAvoidingView>
      <ThemedView
        style={{
          height: 70,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ThemedBtn
          title="Next"
          width="90%"
          disabled={
            !selectedState ||
            !selectedLga ||
            !selectedCity ||
            address.trim().length === 0 ||
            (isPep && !positionHeld) // prevent if PEP but no position selected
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
