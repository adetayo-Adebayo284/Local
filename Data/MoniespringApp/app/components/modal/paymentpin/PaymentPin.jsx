import React, { useState } from "react";
import { Animated } from "react-native";

import FontSizes from "../../../constants/FontSize";
import KeypadKeys from "../../custompad/KeypadKeys";
import Spacer from "../../themedui/Spacer";
import PaymentHeader from "../paymentmodal/PaymentHeader";
import { useThemeColors } from "../../../context/useThemeColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomInput from "../../input/components/CustomInput";
export default function PaymentPin({
  onComplete,
  onRequestClose,
  pinLength = 4,
}) {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();
  const [pin, setPin] = useState([]);

  const handleKeyPress = (val) => {
    if (pin.length < pinLength) {
      const updated = [...pin, val];
      setPin(updated);

      if (updated.length === pinLength) {
        onComplete?.(updated.join(""));
      }
    }
  };

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1));
  };

  return (
    <Animated.View
      style={[
        {
          paddingBottom: insets.bottom + 10,
          backgroundColor: theme.bgSecondary,
        },
      ]}
    >
      <Spacer height={20} />

      <PaymentHeader
        title="Enter payment PIN"
        titleSize={FontSizes.md}
        showFinalAmount={false}
        onRequestClose={onRequestClose}
        closeIconStyle={{ top: 10, right: 25 }}
        style={{
          borderTopLeftRadius: 14,
          borderTopRightRadius: 14,
        }}
      />

      <Spacer height={20} />

      <CustomInput length={pinLength} visible={false} value={pin.join("")} />

      <Spacer height={20} />

      <KeypadKeys onKeyPress={handleKeyPress} onDelete={handleDelete} />
    </Animated.View>
  );
}
