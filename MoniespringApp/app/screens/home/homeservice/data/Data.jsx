import React, { useState, useEffect } from "react";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import Spacer from "../../../../components/themedui/Spacer";
import ForData from "./ForData";
import { InteractionManager } from "react-native";
import AnimatedEntryView from "../../../../components/animations/AnimatedEntryView";

const Data = () => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      const timeout = setTimeout(() => {
        setShowContent(true);
      }, 1);
      return () => clearTimeout(timeout);
    });

    return () => task.cancel();
  }, []);

  return (
    <ThemedScrolled>
      <Spacer height={10} />

      {showContent && (
        <AnimatedEntryView
          from="top"
          duration={300}
          delay={0}
          waitForInteractions
        >
          <ForData />
        </AnimatedEntryView>
      )}
    </ThemedScrolled>
  );
};

export default Data;
