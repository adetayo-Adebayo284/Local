import { StyleSheet } from "react-native";
import { Colors } from "../../../../../constants/Colors";

export default StyleSheet.create({
  container: { alignItems: "center" },
  dotsOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    marginHorizontal: 6,
    marginBottom: 10,
  },
});
