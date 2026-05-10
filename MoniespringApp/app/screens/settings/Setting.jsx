import React, { useEffect, useState } from "react";
import Spacer from "../../components/themedui/Spacer";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../constants/Colors";
import SetMenuLs from "../../components/menu/settings/SetMenuLs";
import ThemedView from "../../components/themedui/ThemedView";
import menuData from "../../../assets/data/SetMenu.json";
import AnimatedEntryView from "../../components/animations/AnimatedEntryView";
import { InteractionManager } from "react-native";
import { useBiometricToggle } from "../../utils/biometrics/useBiometricToggle";

const Setting = () => {
  const [menuItems, setMenuItems] = useState([]);
  const { isEnabled } = useBiometricToggle();

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      const timeout = setTimeout(() => {
        setMenuItems(menuData);
      }, 1);
      return () => clearTimeout(timeout);
    });

    return () => task.cancel();
  }, []);

  return (
    <ThemedScrolled>
      <ThemedView style={GlobalStyles.containerExt}>
        <Spacer height={10} />

        {menuItems.length > 0 && (
          <AnimatedEntryView
            from="top"
            delay={0}
            duration={300}
            waitForInteractions
          >
            <SetMenuLs
              menuData={menuData}
              showIcons={true}
              showLogout={false}
              biometricEnabled={isEnabled}
            />
          </AnimatedEntryView>
        )}
      </ThemedView>
    </ThemedScrolled>
  );
};

export default Setting;
