import { StyleSheet, Dimensions } from "react-native";
import { spacing } from "../../../../../utils/responsive/Spacing";
import FontSizes from "../../../../../constants/FontSize";
import { Colors } from "../../../../../constants/Colors";

const { width } = Dimensions.get("window");
const CARD_PADDING = 20;
const HEADER_HEIGHT = 42;

const styles = StyleSheet.create({
  headerBg: {
    width: "95%",
    paddingTop: 90,
    paddingBottom: 30,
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

  rewardWrapper: {
    borderRadius: 12,
    overflow: "hidden",
  },

  rewardCard: {
    padding: spacing.pH12,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  midBlock: {
    marginLeft: 10,
  },

  inviteesBlock: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: "auto",
  },

  inviteTextWrap: {
    alignItems: "flex-end",
    marginRight: 8,
  },

  coinIcon: {
    width: 40,
    height: 40,
  },

  rewardLabel: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },

  rewardAmount: {
    fontSize: FontSizes.xm,
    fontFamily: "Poppins-SemiBold",
  },

  historyBtn: {
    paddingVertical: 5,
    alignItems: "center",
    alignSelf: "center",
    marginTop: 12,
  },

  historyCenterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  historyTexttab: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    color: Colors.primary,
  },

  referralRow: {
    padding: spacing.pH12,
    paddingBottom: 10,
  },

  copyText: {
    color: Colors.primary,
    fontFamily: "Poppins-SemiBold",
    fontSize: FontSizes.sm,
  },
  refRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  codePill: {
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: spacing.pH14,
  },

  codeText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-SemiBold",
    letterSpacing: 0.8,
  },

  copyPill: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: spacing.pV6,
    paddingHorizontal: spacing.pH14,
    minWidth: 62,
    alignItems: "center",
    justifyContent: "center",
  },

  copyLabel: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-SemiBold",
    color: Colors.white,
  },

  //REFRRAL STEPS

  refhowBox: {
    borderRadius: 12,
    padding: spacing.pH12,
    width: "100%",
  },

  headerTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
    textAlign: "left",
  },

  refhowItem: {
    flexDirection: "row",
    position: "relative",
    backgroundColor: Colors.tint,
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 10,
    padding: spacing.pH10,
    borderRadius: 10,
  },

  counterBadge: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 22,
    height: 22,
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  counterText: {
    color: Colors.white,
    fontSize: FontSizes.sm,
  },

  refhowContent: {
    flex: 1,
    paddingLeft: 32,
  },

  refhowSubtext: {
    fontSize: FontSizes.xs,
    marginBottom: 4,
    fontFamily: "Poppins-Regular",
  },

  refhowReward: {
    alignItems: "flex-end",
    minWidth: 50,
  },

  refhowIc: {
    width: 24,
    height: 24,
    marginBottom: 4,
    resizeMode: "contain",
  },

  refhowAmnt: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontFamily: "Poppins-Regular",
  },
  /* REFER AND EARN LIST TAB */
  referLsCont: {
    paddingHorizontal: spacing.pH12,
    marginTop: 12,
    borderRadius: 12,
  },
  referLsHeader: {
    fontFamily: "Poppins-SemiBold",
    fontSize: FontSizes.xs,
    textAlign: "left",
  },
  referLsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  historyPressable: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.pV6,
    paddingHorizontal: spacing.pH8,
  },
  historyPressableActive: { opacity: 0.9 },
  historyText: {
    fontFamily: "Poppins-SemiBold",
    fontSize: FontSizes.xs,
  },

  tablereferLsHeader: {
    paddingVertical: spacing.pV10,
    paddingHorizontal: spacing.pH10,
    backgroundColor: "transparent",
  },
  cellRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  colInvite: {
    flex: 1.6,
    paddingRight: 4,
    alignItems: "flex-start",
  },
  colStatus: {
    flex: 1.4,
    alignItems: "center",
  },
  colProgress: {
    flex: 1.2,
    alignItems: "flex-end",
  },

  referLsHeaderCell: {
    justifyContent: "center",
    paddingVertical: 0,
  },

  referLsHeaderText: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xs,
    lineHeight: Math.round(FontSizes.xs * 1.4),
  },

  rowContainer: {
    borderRadius: 8,
    marginVertical: 6,
  },
  verifiedRow: {
    backgroundColor: Colors.tint,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  row: {
    paddingVertical: spacing.pV10,
    paddingHorizontal: spacing.pH10,
    justifyContent: "space-between",
  },

  inviteeText: {
    fontFamily: "Poppins-SemiBold",
    fontSize: FontSizes.sm,
  },

  statusCell: {
    justifyContent: "center",
  },
  statusInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 8,
    marginRight: 6,
  },
  statusText: {
    fontFamily: "Poppins-SemiBold",
    fontSize: FontSizes.xs,
  },
  statusTextMuted: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },

  progressCell: { justifyContent: "center" },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 6,
  },
  progressLabel: {
    fontFamily: "Poppins-SemiBold",
    fontSize: FontSizes.xs,
  },

  /* REFEREARN HISTORY */

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerSubtitle: {
    fontSize: FontSizes.xs,
    marginTop: 2,
  },
  kpi: {
    alignItems: "flex-end",
  },
  kpiNum: {
    fontFamily: "Poppins-semiBold",
    fontSize: FontSizes.lg,
  },
  kpiLabel: {
    fontSize: FontSizes.xs,
  },

  refearnhisCont: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
  },

  refearnhisCard: {
    width: width - 20,
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    paddingHorizontal: CARD_PADDING,
    paddingBottom: 10,
    marginTop: 12,
  },

  headerWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    paddingTop: spacing.pH10,
    zIndex: 2,
  },

  headerTop: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  tabText: {
    fontFamily: "Poppins-semiBold",
    fontSize: FontSizes.lg,
  },

  refearnhisItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.pV18,
    borderBottomWidth: 1,
    borderColor: "rgba(218, 208, 255, 0.16)",
    paddingHorizontal: 6,
    marginHorizontal: -CARD_PADDING,
    paddingLeft: CARD_PADDING,
    paddingRight: CARD_PADDING,
    backgroundColor: "transparent",
  },

  refearnhisItemLf: {
    flex: 1,
  },
  refearnhisItemTit: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  refearnhisItemDat: {
    marginTop: 6,
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
  },

  refearnhisItemRg: {
    alignItems: "flex-end",
    justifyContent: "center",
    width: 120,
  },
});

export default styles;
