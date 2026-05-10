import { StyleSheet } from "react-native";
import { spacing } from "../../../utils/responsive/Spacing";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";

const styles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
  },

  card: {
    height: 85,
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "center",
    paddingHorizontal: spacing.pH14,
  },

  title: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xs,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.xs,
    marginTop: 2,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  textContainer: {
    flex: 1,
  },
  icon: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },

  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 99,
    marginHorizontal: spacing.pH6,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 4,
    height: 4,
    borderRadius: 99,
  },
  dotInactive: {
    backgroundColor: "#9e98b3",
  },
});

export default styles;
