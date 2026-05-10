import { StyleSheet, Dimensions } from "react-native";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";

const { width: W } = Dimensions.get("window");
const CARD_W = Math.min(W - 24, 420);
const CARD_H = CARD_W * 1.2;

const scale = 375 / 375;

const styles = StyleSheet.create({
  sectionWrapper: {
    padding: spacing.pH10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginBottom: 16,
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: "#9e98b3",
  },

  subHeader: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    padding: spacing.pH16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  monthText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Medium",
  },
  amounts: {
    flexDirection: "row",
    gap: 10,
  },
  inflow: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  outflow: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  transactionItem: {
    flexDirection: "row",
    padding: spacing.pH10,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.pV8,

    borderRadius: 10,
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 15,
  },
  iconWrapper: {
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: Colors.tint,
    justifyContent: "center",
    alignItems: "center",
  },

  transactionDetails: {
    flexDirection: "column",
  },
  transactionTitle: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    maxWidth: 230,
  },
  transactionDate: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    marginTop: 4,
  },
  /*   transferLabel: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    color: "#80766bff",
    marginTop: 2,
  }, */
  transactionRight: {
    flexDirection: "column",
    alignItems: "flex-end",
  },
  amount: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Medium",
  },
  status: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 3,
    marginTop: 5,
    textAlign: "center",
  },

  emptyStateWrap: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    marginTop: 60,
  },
  emptyStateText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  emptyStateImage: {
    width: 150,
    height: 150,
    resizeMode: "contain",
    opacity: 0.8,
  },

  /* Transaction receipt content */

  tReciptContn: {
    flex: 1,
    padding: spacing.pH20,
    justifyContent: "flex-start",
  },
  tReciptHrow: {
    flexDirection: "row",
    alignItems: "center",
  },
  tReciptLogIm: {
    width: 35 * scale,
    height: 35 * scale,
  },
  tReciptLogtx: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.md * scale,
  },
  tReciptAmnt: {
    fontSize: FontSizes.xmm * scale,
    fontFamily: "Poppins-Medium",
    color: Colors.primary,
    textAlign: "center",
  },
  success: {
    fontSize: FontSizes.sm,
    textAlign: "center",
  },
  tReciptTime: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    textAlign: "center",
  },
  tReciptFotxt: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    textAlign: "center",
  },

  /* Transaction Receipt footer */
  trFooter: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.pV10,
    gap: 25,
  },
  tReciptbtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.pH20,
    borderRadius: 25,
  },
  tReciptbtnText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    textTransform: "capitalize",
  },
  tReciptbtIcon: {
    marginRight: 8,
  },
  /* Transaction Receipt Card Wrapper */
  tReciptImgCard: {
    width: CARD_W,
    height: CARD_H,
    overflow: "hidden",
  },
  watermark: {
    position: "absolute",
    width: 260,
    height: 260,
    opacity: 0.5,
    transform: [{ rotate: "-2deg" }],
    resizeMode: "contain",
  },
  endText: {
    textAlign: "center",
    marginVertical: spacing.pV16,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default styles;
