import { CardStyleInterpolators } from "@react-navigation/stack";

const fadeWithOverlay = ({ current: { progress } }) => ({
  cardStyle: { opacity: progress },
  overlayStyle: {
    opacity: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.3],
    }),
  },
});

export const modalStack = {
  headerShown: false,
  presentation: "transparentModal",
  cardStyle: { backgroundColor: "transparent" },
  animationEnabled: false,
  cardOverlayEnabled: true,
  cardStyleInterpolator: fadeWithOverlay,
};
