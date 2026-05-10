import { StyleSheet } from "react-native";
import FontSizes from "../../constants/FontSize";
import { Colors } from "../../constants/Colors";
import { spacing } from "../../utils/responsive/Spacing";

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  wrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  bottomToggle: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.pV14,
  },

  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  accountText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Light",
  },

  asterikRow: {
    flexDirection: "row",
    marginHorizontal: 3,
    fontFamily: "Poppins-Light",
    marginBottom: 5,
  },
  donthaveCnt: {
    flexDirection: "row",
    alignItems: "center",
  },
  donthaveTxt: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
  link: {
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginLeft: 5,
  },
});

export default styles;
