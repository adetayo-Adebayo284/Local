import React, { useEffect, useState } from "react";
import { GlobalStyles } from "../../../../constants/Colors";
import ThemedScrolled from "../../../../components/themedui/ThemedScrolled";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import ThemedView from "../../../../components/themedui/ThemedView";
import { useAmountOptions } from "../../../../hooks/amounts/useAmountOptions";
import { spacing } from "../../../../utils/responsive/Spacing";
import Shortads from "../../../../components/ads/Shortads";
import ServiceProvd from "../../../../components/serviceprovider/ServiceProvd";
import MoreServBtn from "../../../../components/moreservicebox/MoreServBtn";
import MoreService from "../../../../../assets/data/MoreServices.json";
import Spacer from "../../../../components/themedui/Spacer";
import serviceProviderData from "../../../../../assets/data/ServiceProvider.json";
import AnimatedEntryView from "../../../../components/animations/AnimatedEntryView";
import { InteractionManager, StyleSheet, Pressable } from "react-native";

// Airtime specific icons
export const airtimeIcons = {
  MTN: require("../../../../../assets/images/iconlist/airtime_mtn.png"),
  AIR: require("../../../../../assets/images/iconlist/airtime_airtel.png"),
  GLO: require("../../../../../assets/images/iconlist/airtime_globacom.png"),
  ETI: require("../../../../../assets/images/iconlist/airtime_9mobile.png"),
};

// Airtime display names
export const airtimeDisplayNames = {
  MTN: "MTN",
  AIR: "Airtel",
  GLO: "Glo",
  ETI: "9mobile",
};

const Airtime = () => {
  const [showRecentModal, setShowRecentModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [showContent, setShowContent] = useState(false);
  const [showMoreBtn, setShowMoreBtn] = useState(false);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        setShowContent(true);
      }, 120);

      setTimeout(() => {
        setShowMoreBtn(true);
      }, 400);
    });

    return () => task.cancel();
  }, []);

  return (
    <ThemedScrolled>
      <Pressable style={GlobalStyles.allContainer}>
        <ThemedView style={styles.sectionBox}>
          <Shortads
            onPress={() => console.log("Ad tapped")}
            imageUrl="https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/6848e25d00300cf5a1c9/view?project=67ffd77c0006f3f6290a&mode=admin"
            style={{ height: 50 }}
          />

          {showContent && (
            <AnimatedEntryView
              from="top"
              duration={300}
              delay={0}
              waitForInteractions
            >
              <ThemedCard style={styles.containerBox}>
                <ServiceProvd
                  category="airtime"
                  providerIcons={airtimeIcons}
                  providerDisplayNames={airtimeDisplayNames}
                  serviceProviderData={serviceProviderData}
                  amountOptionsHook={useAmountOptions}
                  amountInputPlaceholder="₦50 - ₦500,000"
                  showRecentModal={showRecentModal}
                  setShowRecentModal={setShowRecentModal}
                  onSelectProvider={setSelectedProvider}
                />
              </ThemedCard>
            </AnimatedEntryView>
          )}
          <Spacer height={10} />
          <MoreServBtn
            animateIn={showMoreBtn}
            showRecentModal={showRecentModal}
            setShowRecentModal={setShowRecentModal}
            services={MoreService["Airtime"]}
          />
        </ThemedView>
      </Pressable>
    </ThemedScrolled>
  );
};

const styles = StyleSheet.create({
  sectionBox: {
    overflow: "hidden",
    marginBottom: spacing.pV10,
    flex: 1,
  },
  bannerAds: {
    width: "100%",
    height: 50,
    borderTopLeftRadius: spacing.pH10,
    borderTopRightRadius: spacing.pH10,
  },
  containerBox: {
    marginTop: -spacing.pV8,
    borderRadius: spacing.pH10,
    paddingTop: spacing.pV2,
    paddingBottom: spacing.pV16,
  },
  AmntCont: {
    paddingHorizontal: spacing.pH10,
    marginBottom: spacing.pV10,
  },
});

export default Airtime;
