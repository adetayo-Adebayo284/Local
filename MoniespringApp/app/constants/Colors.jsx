import { StyleSheet } from "react-native";
import { spacing } from "../utils/responsive/Spacing";

const Colors = {
  primary: "hsl(202, 75.50%, 60.00%)",
  warning: "#a60c24",
  pending: "#ecc94b",
  pending2: "#ff9e0c",
  gray: "#9e98b3",
  tint: "rgba(61, 179, 228, 0.09)",
  sucess: "#2DA175",
  sucessBg: "#e6fbe6",

  white: "hsl(252, 87%, 95%)",
  dark: {
    bgPrimary: "hsl(252, 30%, 15%)",
    bgSecondary: "hsl(252, 30%, 20%)",
    text: "hsl(252, 87%, 95%)",
    white: "hsl(252, 87%, 95%)",
    dividerpay: "#9e98b3",
    gray: "#9e98b3",
    constColor: "hsl(202, 75.50%, 60.00%)",
    ripple: "rgba(97,97,97,0.15)",
    log: "rgba(236, 120, 138, 0.35)",
    tint: "hsla(198, 75.60%, 56.70%, 0.04)",
    homeHeader: "rgba(61, 179, 228, 0.69)",
  },

  light: {
    bgPrimary: "#F8f8FA",
    bgSecondary: "hsl(252, 30%, 100%)",
    text: "hsl(252, 87%, 6%)",
    white: "hsl(252, 87%, 95%)",
    dividerpay: "#dcdcdc",
    gray: "#595959",
    constColor: "hsl(202, 75.50%, 60.00%)",
    ripple: "#c9c9c9",
    /*  ripple: "rgba(0, 0, 0, 0.01)", */
    log: "rgba(236, 120, 138, 0.35)",
    tint: "rgba(61, 179, 228, 0.09)",
    tint2: "rgba(61, 179, 228, 0.2)",
    homeHeader: "hsl(202, 75.50%, 60.00%)",
  },
};

const GlobalStyles = StyleSheet.create({
  allContainer: {
    flex: 1,
    width: "100%",
    paddingHorizontal: spacing.pH16,
    paddingVertical: spacing.pH14,
    paddingBottom: spacing.pV24,
  },
  containerExt: {
    flex: 1,
    width: "100%",
    paddingHorizontal: spacing.pH16,
    paddingVertical: spacing.pH10,
  },

  scrollContainer: {
    flexGrow: 1,
  },
  borderadius: {
    borderRadius: 10,
  },
  padding: {
    padding: spacing.pH10,
  },
  boxShadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
});

export { Colors, GlobalStyles };
