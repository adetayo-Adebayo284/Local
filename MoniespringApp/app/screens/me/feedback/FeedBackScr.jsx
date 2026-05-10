import React from "react";
import ThemedScrolled from "../../../components/themedui/ThemedScrolled";
import { Colors } from "../../../constants/Colors";
import { useThemeColors } from "../../../context/useThemeColors";
import FeedbackTypeMain from "./components/FeedbackTypeMain";
import styles from "./styles/FeedbackTypeStyle";


const FeedBackScr = () => {
  const theme = useThemeColors();

  return (
    <ThemedScrolled
      /*  ref={scrollRef} */
      gradientColors={[Colors.tintLighter, Colors.tintLighter, theme.bgPrimary]}
      gradientLocations={[0, 0.3, 1]}
      style={styles.mainContainer}
    >
      <FeedbackTypeMain />
    </ThemedScrolled>
  );
};

export default FeedBackScr;
