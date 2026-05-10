import { Colors } from "../../../../constants/Colors";
import FontSizes from "../../../../constants/FontSize";
import { StyleSheet } from "react-native";
import { spacing } from "../../../../utils/responsive/Spacing";
import { Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    width: "100%",
    paddingVertical: spacing.pH6,
  },
  headerBg: {
    width: "100%",
    padding: 20,
  },

  headerTextWrap: {
    width: "100%",
  },

  headerBg: {
    width: "100%",
    height: 170,
    padding: 20,
    position: "relative",
  },
  headerImgAbsolute: {
    position: "absolute",
    right: 0,
    top: 0,
    width: width * 0.50,
    height: undefined,
    aspectRatio: 1,
  },
  referText: {
    fontFamily: "Poppins-SemiBold",
    color: Colors.black,
    fontSize: FontSizes.xmm,
  },

  earnText: {
    fontSize: 26,
    color: Colors.white,
    fontFamily: "Poppins-SemiBold",
    marginTop: 4,
  },

  cardContainer: {
    borderRadius: 18,
    padding: spacing.pH16,
    paddingTop: spacing.pV20,
  },

  sectionLabel: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  chip: {
    paddingVertical: spacing.pV10,
    paddingHorizontal: spacing.pH14,
    borderRadius: 14,
    marginRight: 8,
    marginBottom: spacing.pV8,
  },
  chipSelected: {},
  chipText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },

  descHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  charCount: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },

  descriptionBoxWrapper: {
    marginTop: 8,
    position: "relative",
  },
  descriptionBox: {
    minHeight: 200,
    borderRadius: 12,
    padding: spacing.pH16,
    paddingLeft: 18,
    paddingRight: 64,
  },
  cameraBtn: {
    position: "absolute",
    left: 12,
    bottom: 12,
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.tint,
    alignItems: "center",
    justifyContent: "center",
  },

  /* RATING STAR */
  ratingheader: {
    fontSize: FontSizes.sm,
    marginBottom: spacing.pV14,
    fontFamily: "Poppins-Medium",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "80%",
  },
  starRow: {
    flexDirection: "row",
  },
  touchable: {
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  ratingstarvalue: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default styles;
