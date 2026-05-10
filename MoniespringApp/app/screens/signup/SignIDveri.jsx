import React, { useRef } from "react";
import { View, BackHandler, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import Spacer from "../../components/themedui/Spacer";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedView from "../../components/themedui/ThemedView";
import { Colors, GlobalStyles } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import ThemedCard from "../../components/themedui/ThemedCard";
import RightAr from "../../components/icons/seticons/RightAr";
import FontSizes from "../../constants/FontSize";
import StepProgress from "../../components/steps/StepProgress";

const VerificationOptions = [
  {
    id: "nin",
    label: "NIN",

    desc: "Use your National Identification Number",
    screen: "SignIDEntry",
  },
  {
    id: "bvn",
    label: "BVN",

    desc: "Use your Bank Verification Number",
    screen: "SignIDEntry",
  },
];

const SignIDveri = () => {
  const navigation = useNavigation();
  const didNavigateRef = useRef(false);
  const theme = useThemeColors();

  useFocusEffect(
    React.useCallback(() => {
      // Handle hardware back press
      const onBackPress = () => {
        if (!didNavigateRef.current) {
          didNavigateRef.current = true;
          navigation.reset({
            index: 0,
            routes: [{ name: "Onboarding" }],
          });
        }
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      // Handle navigation-based back (gestures/software back button)
      const beforeRemoveListener = navigation.addListener(
        "beforeRemove",
        (e) => {
          if (!didNavigateRef.current) {
            e.preventDefault();
            didNavigateRef.current = true;
            navigation.reset({
              index: 0,
              routes: [{ name: "Onboarding" }],
            });
          }
        }
      );

      return () => {
        backHandler.remove();
        beforeRemoveListener();
        didNavigateRef.current = false;
      };
    }, [navigation])
  );

  return (
    <>
      <Spacer height={15} />
      <StepProgress currentStep={2} totalSteps={8} size={35} strokeWidth={3} />
      <ThemedView style={{ flex: 1 }}>
        <ThemedView style={GlobalStyles.allContainer}>
          <HeaderlogoTitle
            title="Verify your identity"
            contentPrefix="Please select a real name authentication method"
          />
          <Spacer height={25} />
          <ThemedCard style={styles.optionsWrapper}>
            {VerificationOptions.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.option}
                onPress={() => {
                  console.log("Selected:", item.id);
                  navigation.navigate(item.screen, { id: item.id });
                }}
                activeOpacity={0.6}
              >
                <View style={styles.textWrapper}>
                  <ThemedText style={styles.label}>{item.label}</ThemedText>

                  <ThemedText style={styles.desc}>{item.desc}</ThemedText>
                </View>
                <RightAr size={18} color={theme.text} />
              </TouchableOpacity>
            ))}
          </ThemedCard>
        </ThemedView>
      </ThemedView>
    </>
  );
};

const styles = StyleSheet.create({
  optionsWrapper: {
    width: "100%",
    padding: 10,
    borderRadius: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderColor: Colors.gray,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 15,
  },

  iconContainer: {
    padding: 10,
    borderRadius: 50,
    marginRight: 12,
  },
  label: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Bold",
  },
  textWrapper: {
    flex: 1,
  },
  desc: {
    fontSize: FontSizes.xs,
    color: Colors.gray,
  },
});

export default SignIDveri;
