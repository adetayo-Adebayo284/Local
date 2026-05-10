import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../../constants/Colors";
import ThemedView from "../../../components/themedui/ThemedView";
import ProfItemLs from "./components/ProfItemLs";
import React from "react";

import AnimatedHeight from "../../../components/animations/AnimateHeight";

const UserProfileScrn = () => {
  return (
    <ThemedScrolled>
      <AnimatedHeight>
        <ThemedView style={GlobalStyles.containerExt}>
          <ProfItemLs />
        </ThemedView>
      </AnimatedHeight>
    </ThemedScrolled>
  );
};

export default UserProfileScrn;
