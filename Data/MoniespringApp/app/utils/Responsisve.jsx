import { Dimensions, PixelRatio } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const BASE_WIDTH = 375; 

const scale = (size) => (SCREEN_WIDTH / BASE_WIDTH) * size;

export const normalize = (size) => {
  return Math.round(PixelRatio.roundToNearestPixel(scale(size)));
};
