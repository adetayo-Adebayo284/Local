import { StyleSheet, Dimensions } from "react-native";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";


const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    borderRadius: 10,
    marginBottom: 20,
    paddingHorizontal: spacing.pH10,
    paddingVertical: 0,
    minHeight: 56,
    
  },
  sectionTitle: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    lineHeight: 18,

  },

  sectionStats: {
    flexDirection: "row",
  },
  inflowText: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    color: Colors.sucess,
    marginLeft: 12,
  },
  outflowText: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    color: Colors.failed,
    marginLeft: 12,
  },

  /* Cashback card */

  springcashCard: {
    backgroundColor: Colors.tint,
    alignItems: "center",
    padding: spacing.pH10,
    borderRadius: 12,
  },
  springcashavila: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  springcashAmnt: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.mdmd,
    letterSpacing: 0.4,
  },

  springcashrow: {
    flexDirection: "row",
    alignItems: "center",
  },
  springcardicon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },

  springHowto: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  filterTabs: {
    flexDirection: "row",
    backgroundColor: Colors.tint,
    borderRadius: 25,
    padding: 4,
    marginBottom: spacing.pV16,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.pV10,
    borderRadius: 20,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  tabTextActive: {
    color: Colors.white,
  },

  contentContainer: {
    paddingBottom: 20,
  },

  itemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.pH8,
    marginBottom: 10,
    borderRadius: 12,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  transactionDetails: {
    marginLeft: 8,
    flexShrink: 1,
  },

  itemTitle: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    maxWidth: 230,
  },
  itemDate: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    marginTop: 4,
  },
  itemRight: {
    flexDirection: "column",
    alignItems: "flex-end",
  },
  itemAmount: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  itemBalance: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
  },
  dividers: {
    marginBottom: 10,
  },
  endText: {
    textAlign: "center",
    marginVertical: spacing.pV16,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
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
});


export default styles;
