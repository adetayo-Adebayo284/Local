
import { Animated, View } from "react-native";
import { Colors } from "../../../constants/Colors";
import styles from "../styles/PasscodeStyles";

export default function PinDot({ filled = false, size = 16, scale = null }) {

  return (
    <View
      style={[
        styles.dotCircle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: Colors.primary,
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.innerDot,
          {
            width: size / 2,
            height: size / 2,
            borderRadius: size / 4,
            transform: [{ scale: scale ?? 1 }],
            opacity: filled ? 1 : 0,
          },
        ]}
      />
    </View>
  );
}
