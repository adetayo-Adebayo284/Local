import {
  View,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Text,
  Linking,
  Alert,
  Image,
} from "react-native";
import React, { useState, useRef } from "react";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import GlobalInputBx from "../../../components/input/GlobalInputBx";
import ThemedText from "../../../components/themedui/ThemedText";
import { Colors, GlobalStyles } from "../../../constants/Colors";
import HeaderlogoTitle from "../../../components/header/HeaderlogoTitle";
import Spacer from "../../../components/themedui/Spacer";
import FontSizes from "../../../constants/FontSize";
import SignBvnNinFooter from "../../../components/footer/SignBvnNinFooter";
import { useNavigation } from "@react-navigation/native";
import StepProgress from "../../../components/steps/StepProgress";
import BottomSheet, {
  BottomSheetView
} from "@gorhom/bottom-sheet";
import { useThemeColors } from "../../../context/useThemeColors";
import BottomSheetM from "../../../components/modal/BottomSheetM";
import ErrCardModal from "../../../components/modal/ErrCardModal";
import { spacing } from "../../../utils/responsive/Spacing";
import { useUser } from "../../../context/UserContext";
import MainLoader from "../../../components/loaders/MainLoader";

import ninSuccessImage from "../../../../assets/animations/Successex.json";
import ninFailedImage from "../../../../assets/animations/failed.json";

const Nin = () => {
  const { verifyNIN } = useUser();
  const [nin, setnin] = useState("");
  const sheetRef = useRef(null);
  const theme = useThemeColors();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false); /* for ThemedBtn */
  const [mainLoading, setMainLoading] = useState(false); /* For MainLoader */
  const [isBtnDisabled, setIsBtnDisabled] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const dialUSSD = () => {
    if (Platform.OS === "android") {
      const ussdCode = "*346#";
      const encoded = encodeURIComponent(ussdCode);
      Linking.openURL(`tel:${encoded}`).catch(() =>
        Alert.alert("Error", "Unable to open dialer")
      );
    } else {
      Alert.alert(
        "Not supported",
        "Dialing USSD codes is not supported on iOS. Please dial *346# manually."
      );
    }
  };

  const openSheet = () => {
    sheetRef.current?.open();
    Keyboard.dismiss();
  };

  const handleNext = async () => {
    Keyboard.dismiss();
    setLoading(true);

    setTimeout(async () => {
      try {
        const result = await verifyNIN(nin);
        console.log("NIN verified:", result);

        setErrorMsg("NIN verified successfully ");
        setIsSuccess(true);
        setShowModal(true);
        setLoading(false);

        setTimeout(() => {
          setShowModal(false);
          setMainLoading(true);

          setTimeout(() => {
            setMainLoading(false);
            navigation.navigate("SignEm");
          }, 2000);
        }, 1000);
      } catch (err) {
        setErrorMsg(err.message);
        setIsSuccess(false);
        setShowModal(true);
        setLoading(false);
      }
    }, 2000);
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ThemedView style={{ flex: 1 }}>
            <StepProgress
              currentStep={3}
              totalSteps={9}
              size={35}
              strokeWidth={3}
            />

            <ThemedView style={styles.container}>
              <ThemedView style={[GlobalStyles.allContainer]}>
                <HeaderlogoTitle
                  title="Verify NIN"
                  contentPrefix="Confirming your NIN helps us verify your identity and keep your account from fraud "
                />
                <Spacer height={15} />
                <GlobalInputBx
                  placeholder="Enter your NIN Number"
                  showFlag={false}
                  value={nin}
                  autoFocus={false}
                  showDivider={false}
                  onChangeText={(text) => {
                    setnin(text);
                    setIsBtnDisabled(text.length !== 11);
                  }}
                  editable={!loading}
                  maxLength={11}
                  showCountryCode={false}
                  keyboardType={
                    Platform.OS === "ios" ? "number-pad" : "numeric"
                  }
                />

                <Spacer height={10} />
                <SignBvnNinFooter
                  title="Forgot NIN Number?"
                  onPress={openSheet}
                  disabled={loading}
                />

                <Spacer height={20} />
                <ThemedBtn
                  title="Next"
                  onPress={handleNext}
                  disabled={isBtnDisabled}
                  loading={loading}
                />
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      <BottomSheetM ref={sheetRef} snapPoints={["30%"]}>
        <BottomSheetView style={styles.sheetContent}>
          <ThemedText style={styles.sheetTitle}>
            Dial <Text style={styles.hashCode}>*346#</Text> to Retrieve Your NIN
          </ThemedText>
          <ThemedText style={styles.sheetSubText}>
            This method only works on phone numbers that are linked to an NIN.
          </ThemedText>
          <ThemedBtn title={"Tap to dial"} onPress={dialUSSD} />
        </BottomSheetView>
      </BottomSheetM>

      <ErrCardModal
        visible={showModal}
        onCancel={() => {
          setShowModal(false);
          if (isSuccess) navigation.navigate("SignPasscode");
        }}
        title={isSuccess ? "Success" : "Failed"}
        cancelText={isSuccess ? "Continue" : "Okay"}
        description={errorMsg}
        allowBackdropDismiss={false}
        allowBackGestureDismiss={false}
        singleBtn={true}
        hideButtons={isSuccess}
        showImage={true}
        image={isSuccess ? ninSuccessImage : ninFailedImage}
      />

      <MainLoader visible={mainLoading} preventBackGesture />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: spacing.pH10,
  },

  sheetContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.pH20,
    paddingVertical: spacing.pV32,
  },
  sheetTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
  },
  hashCode: {
    color: Colors.primary,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Bold",
  },
  sheetSubText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    marginTop: spacing.pH10,
    marginBottom: spacing.pV20,
  },
});

export default Nin;
