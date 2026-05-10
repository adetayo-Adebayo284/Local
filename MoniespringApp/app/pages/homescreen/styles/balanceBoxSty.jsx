import { StyleSheet, Dimensions } from "react-native";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    alignSelf: "center",
  },
  balanceBox: {
    width: "100%",
    right: 0,
    borderRadius: 10,
    height: 85,
  },
  balanceTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLeftSec: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  balanceRightSec: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceAmnt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hiddenBalance: {
    height: FontSizes.md + 4,
    justifyContent: "center",
  },

  balanceRefamnt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  amountText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-semiBold",
    color: "hsl(252, 30%, 100%)",
  },
  smallText: {
    fontSize: FontSizes.xs,
    color: "hsl(252, 30%, 100%)",
    fontFamily: "Poppins-Regular",
  },
  shield: {
    width: 15,
    height: 15,
    marginRight: 5,
    alignSelf: "center",
  },

  icon: {
    width: 12,
    height: 12,
    resizeMode: "contain",
  },

  asterikRow: {
    flexDirection: "row",
    gap: 1,
    alignItems: "center",
  },

  networkErrorText: {
    color: Colors.warning,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    flexWrap: "wrap",
  },
  netetxt: {
    color: Colors.warning,
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
    flexWrap: "wrap",
  },
  springCashRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
  },
  sprignch: {
    color: Colors.primary,
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xs,
  },
  iconbtn: {
    backgroundColor: "hsl(252, 30%, 100%)",
    flexShrink: 0,
  },
  hiddenBalances: {
    height: FontSizes.md + 8,
    justifyContent: "center",
  },
  amounttxs: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-semiBold",
  },
  smallTxt: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});

export default styles;
