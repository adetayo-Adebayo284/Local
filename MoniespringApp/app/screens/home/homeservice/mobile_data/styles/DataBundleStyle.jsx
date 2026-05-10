import { StyleSheet } from "react-native";
import { spacing } from "../../../../../utils/responsive/Spacing";
import FontSizes from "../../../../../constants/FontSize";
import { Colors } from "../../../../../constants/Colors";

export const CONTAINER_PADDING = 10;
export const CARD_HEIGHT = 135;
export const VERTICAL_GAP = 10;
export const rowHeight = CARD_HEIGHT + VERTICAL_GAP;

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    padding: CONTAINER_PADDING,
  },

  tabs: {
    marginBottom: 6,
  },
  tab: {
    marginRight: 16,
    paddingBottom: spacing.pV6,
    alignItems: "center",
  },
  indicator: {
    height: 2,
    width: 30,
    borderRadius: 20,
    marginTop: 2,
  },
  tabText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Light",
  },
  activeTabText: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontFamily: "Poppins-Medium",
  },
  tabText: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Light",
  },
  activeTab: {
    borderBottomWidth: 1,
  },
  activeTabText: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontFamily: "Poppins-Medium",
  },
  card: {
    flex: 1 / 3,
    margin: 4,
    borderRadius: 8,
    height: 130,
    padding: spacing.pH10,
  },
  cardContent: {
    alignItems: "center",
  },
  cardDay: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  volumeWrap: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  volume: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Medium",
  },
  size: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Medium",
    textTransform: "uppercase",
    marginLeft: 2,
  },
  amount: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  label: {
    fontSize: 10,
    fontFamily: "Poppins-Regular",
    color: Colors.primary,
  },
  cashback: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    flexShrink: 1,
  },
  cardBottom: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
   
  },
  /* GIFT DATA */
  recomWrapper: {
    borderRadius: 14,
    paddingVertical: spacing.pV10,
    paddingHorizontal: spacing.pH10,
  },

  recomCard: {
    borderRadius: 12,
    padding: spacing.pH10,
  },
  recomTitle: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  recomQuota: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Medium",
  },
  recomDuration: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  recomStockLeft: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    color: Colors.pending2,
    marginVertical: 2,
  },
  recomPrice: {
    fontSize: FontSizes.sm,
  fontFamily: "Poppins-Regular",
    
  },

  trackContainerCentered: {
    marginTop: 8,
    alignItems: "center",
  },
  trackShort: {
    height: 4,
    backgroundColor: Colors.gray,
    borderRadius: 5,
    overflow: "hidden",
  },
  thumb: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 2,
    backgroundColor: Colors.primary,

  },
});

export default styles;
