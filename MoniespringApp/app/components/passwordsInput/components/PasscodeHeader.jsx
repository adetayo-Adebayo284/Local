import EyeVisibilityToggle from "../../eyeToggle/eyeVisibilityToggle";
import PassLabel from "../PassLabel";
import React from "react";
import { View } from "react-native";

export default function PasscodeHeader({
  passLabel,
  passLabelTheme,
  showToggleEye,
  theme,
}) {
    
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
      <PassLabel label={passLabel} themedText={passLabelTheme} />
      {showToggleEye && (
        <EyeVisibilityToggle syncKey="passcode" size={16} color={theme.text} />
      )}
    </View>
  );
}
