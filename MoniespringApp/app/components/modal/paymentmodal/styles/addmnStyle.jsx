import { StyleSheet } from "react-native";
import FontSizes from "../../../../constants/FontSize";
import { spacing } from "../../../../utils/responsive/Spacing";
import { Colors } from "../../../../constants/Colors";

const styles = StyleSheet.create({
  bitTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
  },
  acntdivider: {
    marginVertical: spacing.pV6,
  },
  anctlabel: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  anctaccount: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-semiBold",
    marginVertical: spacing.pV6,
  },
  acntbuttonRow: {
    flexDirection: "row",
  },
  copyBtn: {
    flex: 1,
    alignItems: "center",
    marginRight: 8,
  },
});

export default styles;
