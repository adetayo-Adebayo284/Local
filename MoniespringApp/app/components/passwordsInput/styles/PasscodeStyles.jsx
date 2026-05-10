import { StyleSheet, Platform } from "react-native";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";

const styles = StyleSheet.create({
  inputSection: {
    borderRadius: 10,
    padding: 15,
    width: "100%",
  },
  pinSection: {
    marginBottom: 5,
  },
  pinBoxWrapper: {
    borderWidth: 1,
    borderColor: Colors.gray,
    borderRadius: 10,
    padding: 15,
    justifyContent: "center",
  },
  pinBox: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  pinInput: {
    width: 35,
    height: 35,
    borderRadius: 6,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.lg,
    textAlign: "center",
    lineHeight: 40,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    ...(Platform.OS === "android" && {
      textAlignVertical: "center",
      includeFontPadding: false,
    }),
  },
  digitText: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Regular",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  dotIcon: {
    marginTop: Platform.OS === "android" ? 1 : 0,
    opacity: 1,
  },
  dotCircle: {
    width: 10,
    height: 10,
    borderRadius: 6,
    alignSelf: "center",
  },
  emptyDot: {
    fontSize: FontSizes.md,
    color: "transparent",
  },
  pinLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  activePinInput: {
    borderColor: Colors.primary,
    borderWidth: 1,
  },
});

export default styles;
