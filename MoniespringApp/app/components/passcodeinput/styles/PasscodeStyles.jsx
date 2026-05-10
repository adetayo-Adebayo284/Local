import { StyleSheet } from "react-native";
import { spacing } from "../../../utils/responsive/Spacing";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    borderTopRightRadius:15,
    borderTopLeftRadius:15,
    marginTop:20
  },
  greeting: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
  },
  enterPinTxt: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },

  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
   /*  marginBottom: 12, */
  },
  dotCircle: {
    marginHorizontal: 8,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  innerDot: {
    backgroundColor: Colors.primary,
  },

  pad: {
    paddingVertical: spacing.pV10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 8,
  },
  key: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconKey: {
    alignItems: "center",
    justifyContent: "center",
  },
  keySpacer: {
    opacity: 0,
  },

  divider: {
    borderTopWidth: 1,
    borderColor: "#9e98b3",
  },

  keyText: {
    fontFamily: "Poppins-Regular",
  },
  fgttx: {
    fontFamily: "Poppins-Regular",
    color: Colors.primary,
  },

  forgotBtn: {
    alignSelf: "center",
    paddingVertical: spacing.pV6,
    paddingHorizontal: spacing.pH8,
  },
});

export default styles;
