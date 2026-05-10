import React from "react";
import SetMenuLs from "../../../../screens/settings/components/SetMenuLs";
import ThemedCard from "../../../themedui/ThemedCard";
import ThemedScrolled from "../../../themedui/ThemedScrolled";
import AddMoneyList from "../../../../../assets/data/addMoneyLs.json";
import { GlobalStyles } from "../../../../constants/Colors";
import ViaBank from "../components/ViaBank";
import Spacer from "../../../themedui/Spacer";
import styles from "../styles/addmnStyle";

export default function AddMoneyScrn() {
  const extraContentMap = {
    sendMoneyviaBank: (
      <>
        <ViaBank />
        <Spacer height={18} />
      </>
    ),
  };

  return (
    <ThemedScrolled style={GlobalStyles.allContainer}>
      <SetMenuLs
        menuData={AddMoneyList}
        titleStyle={styles.bitTitle}
        extraContentMap={extraContentMap}
        
      />
    </ThemedScrolled>
  );
}
