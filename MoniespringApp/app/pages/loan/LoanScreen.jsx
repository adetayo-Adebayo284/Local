import React, { useState, useCallback } from "react";
import { StyleSheet } from "react-native";
import { SafeLayout } from "../../components/safelayout/SafeLayout";

import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../constants/Colors";
import LoanIntro from "./LoanIntro";

const LoanScreen = () => {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error("Refresh error", error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  return (
    <SafeLayout styles={styles.container}>
      <ThemedScrolled
        style={GlobalStyles.allContainer}
        enableRefresh={true}
        refreshing={refreshing}
        onRefresh={onRefresh}
      >
        <LoanIntro />
      </ThemedScrolled>
    </SafeLayout>
  );
};

export default LoanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
