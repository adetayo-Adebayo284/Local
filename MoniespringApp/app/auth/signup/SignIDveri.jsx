import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Colors, GlobalStyles } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import Spacer from "../../components/themedui/Spacer";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedView from "../../components/themedui/ThemedView";
import HeaderlogoTitle from "../../components/header/HeaderlogoTitle";
import ThemedCard from "../../components/themedui/ThemedCard";
import RightAr from "../../components/icons/seticons/RightAr";
import FontSizes from "../../constants/FontSize";
import { useIdentity } from "../../context/user/hooks/useIdentity";
import { spacing } from "../../utils/responsive/Spacing";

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
  const route = useRoute();
  const theme = useThemeColors();
  const { hasBvn, hasNin } = useIdentity();

  const handlePress = (item) => {
    // only allow navigation if not yet verified
    if ((item.id === "bvn" && !hasBvn) || (item.id === "nin" && !hasNin)) {
      navigation.navigate(item.screen, {
        id: item.id,
        ...route?.params,
      });
    }
  };

  return (
    <ThemedView style={{ flex: 1 }}>
      <ThemedView style={GlobalStyles.allContainer}>
        <HeaderlogoTitle
          title="Verify your identity"
          contentPrefix="Please select a verification method"
        />
        <Spacer height={25} />

        <ThemedCard style={styles.optionsWrapper}>
          {VerificationOptions.map((item) => {
            const verified =
              (item.id === "bvn" && hasBvn) || (item.id === "nin" && hasNin);

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.option,
                  { borderColor: theme.border || Colors.gray },
                  verified && { opacity: 0.5 },
                ]}
                activeOpacity={0.6}
                onPress={() => handlePress(item)}
                disabled={verified}
              >
                <View style={styles.textWrapper}>
                  <ThemedText style={styles.label}>{item.label}</ThemedText>
                  <ThemedText style={styles.desc}>{item.desc}</ThemedText>
                </View>
                <RightAr size={18} color={theme.text} />
              </TouchableOpacity>
            );
          })}
        </ThemedCard>
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  optionsWrapper: {
    width: "100%",
    padding: spacing.pH10,
    borderRadius: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.pH12,
    marginBottom: spacing.pV14,
  },
  label: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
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
