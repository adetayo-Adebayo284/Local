import MainLoader from "../../../components/loaders/MainLoader";
import React, { useEffect, useState } from "react";
import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import HomeMoreItems from "../../../components/homemore/HomeMoreItems";
import { InteractionManager } from "react-native";

const HomeMore = () => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setShowContent(true);
    });

    return () => task.cancel();
  }, []);

  if (!showContent) {
    return <MainLoader />;
  }

  return (
    <ThemedScrolled>
      <HomeMoreItems />
    </ThemedScrolled>
  );
};

export default HomeMore;
