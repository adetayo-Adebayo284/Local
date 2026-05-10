import React from "react";
import { View } from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const Spacer = ({ width = "100%", height = 40 }) => {
  const resolvedWidth =
    typeof width === "string" && width.includes("%") ? wp(width) : width;
  const resolvedHeight =
    typeof height === "string" && height.includes("%") ? hp(height) : height;

  return <View style={{ width: resolvedWidth, height: resolvedHeight }} />;
};

export default Spacer;
