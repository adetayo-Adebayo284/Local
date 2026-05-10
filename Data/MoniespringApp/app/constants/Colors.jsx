import { StyleSheet } from "react-native";
import { spacing } from "../utils/responsive/Spacing";
import FontSizes from "./FontSize";

const Colors = {
  primary: "hsla(202, 76%, 60%, 1.00)",
  warning: "rgba(255, 0,0,0.6)",
  backgrwarn: "#fff0f0",
  pending: "#ecc94b",
  pending2: "#FF9100",
  gray: "#9e98b3",
  tint: "hsla(198, 76%, 57%, 0.07)",
  tintLight: "hsl(202, 75.5%, 70%)",
  tintLighter: "hsl(202, 75.5%, 80%)",
  tintLightest: "hsl(202, 75.5%, 90%)",

  tintDark: "hsl(202, 75.5%, 50%)",
  tintDarker: "hsl(202, 75.5%, 45%)",
  tintDarkest: "hsl(202, 75.5%, 40%)",
  sucess: "#00b876",
  failed: "#DC0C48",
  reversed: "#9e98b3",
  sucessBg: "#e6fbe6",
  bgErr: "hsla(343, 90%, 45%, 0.06)",
  bgSuc: "hsla(159, 100%, 36%, 0.06)",
  bgPend: "hsla(45, 100%, 50%, 0.06)",
  bgPend2: "hsla(36, 100%, 50%, 0.06)",

  white: "hsl(252, 30%, 100%)",
  black: "hsl(252, 30%, 16%)",
  dark: {
    bgPrimary: "hsl(252, 30%, 16%)",
    bgSecondary: "hsl(252, 30%, 19%)",
    text: "hsl(252, 87%, 95%)",
    white: "hsl(252, 87%, 95%)",
    dividerpay: "#9e98b3",
    gray: "#9e98b3",
    constColor: "#4caee6ff",
    ripple: "rgba(97,97,97,0.15)",
    log: "rgba(236, 120, 138, 0.35)",
    tint: "hsla(198, 75.60%, 56.70%, 0.04)",
    tint2: "rgba(61, 179, 228, 0.2)",
  },

  light: {
    bgPrimary: "#f8f8faff",
    bgSecondary: "hsl(252, 30%, 100%)",
    /*  text: "hsla(251, 87%, 6%, 1.00)", */
    text: "hsl(252, 30%, 16%)",
    white: "hsl(252, 87%, 95%)",
    dividerpay: "rgba(218, 208, 255, 0.30)",
    /*   gray: "#595959", */
    gray: "#6f6f77",
    constColor: "#4caee6ff",
    ripple: "#c9c9c9",
    /*  ripple: "rgba(0, 0, 0, 0.01)", */
    log: "rgba(236, 120, 138, 0.35)",
    tint: "rgba(61, 179, 228, 0.07)",
    tint2: "rgba(61, 179, 228, 0.2)",
  },
};

const GlobalStyles = StyleSheet.create({
  allContainer: {
    flex: 1,
    width: "100%",
    paddingHorizontal: spacing.pH16,
    paddingVertical: spacing.pH14,
    /*  paddingBottom: spacing.pV20, */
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

  containerBox: {
    marginTop: -spacing.pV8,
    borderRadius: spacing.pH10,
    paddingTop: spacing.pV2,
  },
  alerttext: {
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  fixedBtn: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
  },
  bottomContainer: {
    paddingVertical: spacing.pV16,
    paddingBottom: 24,
    alignItems: "center",
    justifyContent: "center",
  },

  sslsCont: {
    flex: 1,
    paddingHorizontal: spacing.pH14,
    paddingTop: spacing.pV20,
    paddingBottom: 40,
    justifyContent: "flex-start",
  },
  sslsFooter: {
    marginTop: "auto",
    width: "100%",
  },
});

export { Colors, GlobalStyles };
