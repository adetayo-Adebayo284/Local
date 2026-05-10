import React, { useEffect, useState } from "react";
import Spacer from "../../components/themedui/Spacer";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../constants/Colors";
import SetMenuLs from "./components/SetMenuLs";
import ThemedView from "../../components/themedui/ThemedView";
import setMenuData from "../../../assets/data/SetMenu.json";
import { useBiometricToggle } from "./loginsettings/biometrics/useBiometricToggle";
import AnimatedHeight from "../../components/animations/AnimateHeight";

const Setting = () => {
  const [menuItems, setMenuItems] = useState([]);
  const { isEnabled } = useBiometricToggle();

  return (
    <ThemedScrolled>
      <AnimatedHeight>
        <ThemedView style={GlobalStyles.containerExt}>
          <Spacer height={10} />

          <SetMenuLs
            menuData={setMenuData}
            showIcons={true}
            showLogout={false}
            biometricEnabled={isEnabled}
          />
        </ThemedView>
      </AnimatedHeight>
    </ThemedScrolled>
  );
};

export default Setting;
