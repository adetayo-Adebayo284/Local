import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";

import AmountHeader from "../../../../components/amountbox/AmountHeader";
import { useThemeColors } from "../../../../context/useThemeColors";
import { Colors } from "../../../../constants/Colors";
import { RightArr } from "../../../../components/icons/globalicons/Globalicons";
import BankTooltip from "./BankTooltip";
import ThemedText from "../../../../components/themedui/ThemedText";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import Spacer from "../../../../components/themedui/Spacer";
import GlobalInputBx from "../../../../components/input/GlobalInputBx";
import FontSizes from "../../../../constants/FontSize";
import ClearInputBtn from "../../../../components/input/ClearInputBtn";
import ThemedDivider from "../../../../components/themedui/ThemedDivider";
import { spacing } from "../../../../utils/responsive/Spacing";

export default function BankInput() {
  const theme = useThemeColors();
  return (
    <ThemedCard style={styles.container}>
      <View style={styles.card}>
        <AmountHeader title="Recipient Account" style={styles.title} />
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Enter 10-digit Account No."
            placeholderTextColor="#9e98b3"
            value="8142387451"
            keyboardType="numeric"
          />

          <ClearInputBtn onPress={() => onChangeText("")} />
        </View>
        <ThemedDivider />
        <TouchableOpacity style={styles.selectBankRow}>
          <ThemedGray style={styles.selectBankText}>Select bank</ThemedGray>

          <RightArr size={16} color={Colors.gray} />
        </TouchableOpacity>
        <ThemedDivider />
        <Spacer height={16} />
        <BankTooltip
          icon={require("../../../../../assets/images/iconlist/placeholder.png")}
        />
        <Spacer height={25} />
        <ThemedBtn title={"Next"} disabled />
      </View>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.pH14,
    borderRadius: 20,
  },
  card: {
    width: "100%",
  },
  title: {
    fontSize: 16,
    fontFamily: "Poppins-Regular",
    color: Colors.primary,
    marginBottom: 10,
  },
  inputRow: {
    borderRadius: 10,
    padding: spacing.pH10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "transparent",
  },

  input: {
    flex: 1,
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    lineHeight: 25,
    caretColor: Colors.primary,
    backgroundColor: "transparent",
    textAlignVertical: "center",
    paddingVertical: 0,
    paddingHorizontal: 0,
    includeFontPadding: false,
    justifyContent: "center",
  },
  clearBtn: {
    paddingHorizontal: 10,
  },
  clearText: {
    fontSize: 22,
    color: "#aaa",
  },
  selectBankRow: {
    marginTop: 20,
    paddingVertical: 15,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  selectBankText: {
    fontSize: 16,
  },
  arrow: {
    fontSize: 22,
    color: "#999",
  },
  bankItem: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#f6f4ff",
    borderRadius: 12,
  },
  bankIcon: {
    width: 32,
    height: 32,
    marginRight: 10,
  },
  bankName: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },

  nextText: {
    color: "white",
    fontSize: 17,
    fontWeight: "600",
  },
});
