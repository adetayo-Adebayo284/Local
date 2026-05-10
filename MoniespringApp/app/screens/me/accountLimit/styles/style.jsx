import { StyleSheet, Platform } from "react-native";
import FontSizes from "../../../../constants/FontSize";
import { spacing } from "../../../../utils/responsive/Spacing";
import { Colors } from "../../../../constants/Colors";

const styles = StyleSheet.create({
  listWrap: {
    padding: spacing.pH12,
    paddingBottom: 80,
  },

  cardPressable: {
    borderRadius: 10,
    overflow: Platform.OS === "android" ? "hidden" : "visible",
  },
  card: {
    borderRadius: 10,
    paddingVertical: spacing.pV12,
    paddingRight: 12,
    paddingLeft: 56,
    minHeight: 100,
  },

  leftColumn: {
    position: "absolute",
    left: 12,
    top: 12,
    width: 44,
    alignItems: "center",
  },
  badgeWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgSuc,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 6,
  },
  verifiedIcon: {
    width: 12,
    height: 12,
    marginRight: 4,
  },
  verifiedText: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xxs,
    color: Colors.sucess,
  },

  reqTextRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  reqTextNoFlex: {
    width: 30,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },

  barWrap: {
    marginTop: 8,
    width: 6,
    height: 72,
    alignItems: "center",
  },
  barTrack: {
    position: "absolute",
    width: 6,
    top: 0,
    bottom: 0,
    borderRadius: 6,
  },
  verifyNowBtn: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },

  verifyNowText: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xxs,
    top: Platform.OS === "ios" ? 0.5 : 0,
  },

  barFill: {
    position: "absolute",
    bottom: 0,
    width: 4,
    borderRadius: 4,
  },

  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardTitle: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.sm,
  },
  cardSubtitle: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginTop: 2,
  },
  bottomWrap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.pH12,
    paddingVertical: 14,
  },

  currentPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 2,
  },

  currentPillText: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xxs,
  },

  innerBox: {
    borderRadius: 10,
    padding: spacing.pH10,
    marginTop: 8,
  },

  keyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  keyLabel: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xs,
  },
  keyValue: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xs,
  },

  requirementsWrap: {
    marginTop: 8,
  },
  reqTitle: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginBottom: 6,
  },
  reqRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  reqDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
    borderWidth: 1,
  },
  reqText: {
    flex: 1,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },

  /* footer */
  cardFooter: {
    marginTop: 8,
    alignItems: "flex-end",
  },
  footerAction: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },
});

export default styles;
