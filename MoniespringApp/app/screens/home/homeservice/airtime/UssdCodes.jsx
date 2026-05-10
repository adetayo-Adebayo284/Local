import { View } from "react-native";
import React from "react";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../../../constants/Colors";
import ShortCodeEnquiry from "../../../../components/ussdcode/ShortCodeEnquiry";
import Spacer from "../../../../components/themedui/Spacer";
import { useThemeColors } from "../../../../context/useThemeColors";

const UssdCodes = () => {
  const theme = useThemeColors();
  return (
    <ThemedScrolled style={{ backgroundColor: theme.bgSecondary }}>
      <View style={GlobalStyles.containerExt}>
        <Spacer height={1} />
        <ShortCodeEnquiry />
      </View>
    </ThemedScrolled>
  );
};

export default UssdCodes;
