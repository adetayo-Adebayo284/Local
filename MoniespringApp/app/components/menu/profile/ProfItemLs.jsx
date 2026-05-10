import React, { memo } from "react";
import { View, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import ProfItemBtn from "./ProfItemBtn";
import ThemedCard from "../../themedui/ThemedCard";
import GlobalAvatar from "../../avatar/GlobalAvatar";
import ThemedText from "../../themedui/ThemedText";
import FontSizes from "../../../constants/FontSize";
import Spacer from "../../themedui/Spacer";
import { useUser } from "../../../context/UserContext";
import MainLoader from "../../loaders/MainLoader";
import AnimatedEntryView from "../../animations/AnimatedEntryView";
import { useProfileItems } from "../../../hooks/profile/useProfileItems";
import NetToastHandler from "../../../hooks/net/NetToastHandler";

const ProfItemLs = () => {
  const { userProfile, ninProfile } = useUser();
  const navigation = useNavigation();
  const { profileItems, loading, error } = useProfileItems();
  const renderSection = (sectionNumber) => {
    const items = profileItems.filter((item) => item.section === sectionNumber);
    if (items.length === 0) return null;

    return (
      <ThemedCard key={sectionNumber} style={styles.section}>
        {sectionNumber === 1 && (
          <>
            <ThemedCard height={10} />
            <View style={styles.wrapper}>
              <GlobalAvatar width={70} height={70} />
              <ThemedCard style={styles.accountRow}>
                <ThemedText style={styles.accountText}>
                  {ninProfile?.first_name || userProfile?.nickname || "Emmy"}
                </ThemedText>
              </ThemedCard>
            </View>
            <Spacer height={30} />
          </>
        )}

        {items.map((item) => {
          let value = "Not set";

          // === OVERRIDES FROM NIN ===
          if (sectionNumber === 2) {
            switch (item.id) {
              case 23: {
                // Full Name = first + middle + surname
                const { first_name, middle_name, surname } = ninProfile || {};
                value = [first_name, middle_name, surname]
                  .filter((n) => !!n)
                  .join(" ");
                break;
              }
              case 24: {
                const rawGender = ninProfile?.gender;
                if (rawGender) {
                  value =
                    rawGender.charAt(0).toUpperCase() +
                    rawGender.slice(1).toLowerCase();
                } else {
                  value = "Not set";
                }
                break;
              }

              case 26: {
                const raw = ninProfile?.dob;

                if (raw) {
                  if (raw.includes("_")) {
                    const parts = raw.split("_");
                    if (parts.length === 3) {
                      const month = parts[1].substring(0, 3).toLowerCase();
                      value = `${month.charAt(0).toUpperCase()}${month.slice(
                        1
                      )} **, **`;
                    }
                  } else if (raw.includes("-")) {
                    const parts = raw.split("-");
                    if (parts.length === 3) {
                      const monthNum = parts[1];
                      const monthMap = {
                        "01": "Jan",
                        "02": "Feb",
                        "03": "Mar",
                        "04": "Apr",
                        "05": "May",
                        "06": "Jun",
                        "07": "Jul",
                        "08": "Aug",
                        "09": "Sep",
                        10: "Oct",
                        11: "Nov",
                        12: "Dec",
                      };
                      const month = monthMap[monthNum] || "Unk";
                      value = `${month} **, **`;
                    }
                  } else {
                    value = "Not set";
                  }
                }
                break;
              }

              // other IDs fall through
            }
          }

          // fallback to your existing mapping logic
          if (value === "Not set" && item.field && userProfile?.[item.field]) {
            value = userProfile[item.field];
            if (item.transform === "slice1") {
              value = value.slice(1);
            }
          } else if (value === "Not set" && item.value !== undefined) {
            value = item.value;
          }

          return (
            <ProfItemBtn
              key={item.id}
              title={item.title}
              value={value}
              showArrow={item.showArrow !== false}
              isEditable={!!item.screen}
              onEditPress={() => {
                if (item.screen) {
                  navigation.navigate(item.screen);
                }
              }}
            />
          );
        })}
      </ThemedCard>
    );
  };

  return (
    <NetToastHandler mode="full">
      {loading ? (
        <MainLoader visible={true} preventBackGesture />
      ) : (
        <AnimatedEntryView
          from="top"
          delay={0}
          duration={300}
          waitForInteractions
        >
          {renderSection(1)}
          {renderSection(2)}
          {renderSection(3)}
        </AnimatedEntryView>
      )}
    </NetToastHandler>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  accountText: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Light",
  },
});

export default memo(ProfItemLs);
