import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../../constants/Colors";
import ThemedView from "../../../components/themedui/ThemedView";
import Spacer from "../../../components/themedui/Spacer";
import ProfItemLs from "../../../components/menu/profile/ProfItemLs";
import React from "react";

const UserProfile = () => {
  return (
    <ThemedScrolled>
      <ThemedView style={GlobalStyles.containerExt}>
        <Spacer height={15} />
        <ProfItemLs />
      </ThemedView>
    </ThemedScrolled>
  );
};

export default UserProfile;
