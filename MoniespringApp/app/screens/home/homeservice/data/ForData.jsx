import { View, Text, StyleSheet } from "react-native";
import React, { useState, useEffect } from "react";
import { GlobalStyles } from "../../../../constants/Colors";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import ProviderInput from "../../../../components/input/ProviderInput";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import ThemedDivider from "../../../../components/themedui/ThemedDivider";
import { useThemeColors } from "../../../../context/useThemeColors";
import MoreServBtn from "../../../../components/moreservicebox/MoreServBtn";
import Spacer from "../../../../components/themedui/Spacer";
import Shortads from "../../../../components/ads/Shortads";
import MoreService from "../../../../../assets/data/MoreServices.json";
import { DataBundles } from "./DataBundles";
import { InteractionManager } from "react-native";
import AnimatedEntryView from "../../../../components/animations/AnimatedEntryView";
import { spacing } from "../../../../utils/responsive/Spacing";

const ForData = () => {
  const theme = useThemeColors();

  const [showRecentModal, setShowRecentModal] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [amount, setAmount] = useState("");
  const [showMoreBtn, setShowMoreBtn] = useState(false);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      const timer = setTimeout(() => {
        setShowMoreBtn(true);
      }, 150);
      return () => clearTimeout(timer);
    });

    return () => task.cancel();
  }, []);

  return (
    <ThemedScrolled>
      <Spacer height={15} />
      <View style={GlobalStyles.allContainer}>
        <View style={styles.sectionBox}>
          <Shortads
            onPress={() => console.log("Ad tapped")}
            imageUrl="https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/6848dd7b003017d2a998/view?project=67ffd77c0006f3f6290a&mode=admin"
            style={{ height: 50 }}
          />
          <ThemedCard style={styles.containerBox}>
            <ProviderInput
              showRecentModal={showRecentModal}
              setShowRecentModal={setShowRecentModal}
              dropdownVisible={dropdownVisible}
              setDropdownVisible={setDropdownVisible}
              onSelectProvider={setSelectedProvider}
            />
          </ThemedCard>

          {showMoreBtn && (
            <AnimatedEntryView
              from="top"
              duration={300}
              delay={0}
              waitForInteractions
            >
              <Spacer height={10} />
              <DataBundles />

              <Spacer height={10} />
              <MoreServBtn
                showRecentModal={showRecentModal}
                setShowRecentModal={setShowRecentModal}
                services={MoreService["Data"]}
              />
            </AnimatedEntryView>
          )}
        </View>
      </View>
    </ThemedScrolled>
  );
};

const styles = StyleSheet.create({
  sectionBox: {
    overflow: "hidden",
    marginBottom: 10,
    flex: 1,
  },

  containerBox: {
    marginTop: -8,
    borderRadius: 10,
    paddingTop: 3,
    paddingBottom: 16,
  },
  AmntCont: {
    paddingHorizontal: 10,
    marginBottom: 10,
  },
});

export default ForData;
