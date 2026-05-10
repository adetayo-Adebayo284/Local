import React, { memo } from "react";
import { StyleSheet, View, ActivityIndicator, InteractionManager } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useProfileConfig } from "../context/ProfileConfigContext";
import { spacing } from "../../../../utils/responsive/Spacing";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import ProfItemBtn from "./ProfItemBtn";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import Spacer from "../../../../components/themedui/Spacer";
import NetToastHandler from "../../../../hooks/net/NetToastHandler";
import ProfileCard from "./ProfileCard";

const ProfItemLs = () => {
  const navigation = useNavigation();
  const { user } = useUser();
  const { profileItems, userProfile, userIdentity } = useProfileConfig();

  // safety: fallback identity fields
  const identity = userIdentity?.trueIdentity || {};
  const displayName = userIdentity?.displayName || null;

  const renderSection = (sectionNumber, index) => {
    const items = profileItems.filter((item) => item.section === sectionNumber);
    if (!items.length) return null;

    return (
      <View key={sectionNumber} style={{ marginBottom: 12 }}>
        <ThemedCard style={styles.section}>
          {sectionNumber === 1 && <Spacer height={20} />}

          {items.map((item) => {
            // default
            let value = "Not set";

            if (sectionNumber === 2) {
              switch (item.id) {
                case 23: {
                  const { first_name, middle_name, surname } = identity || {};
                  value = [first_name, middle_name, surname]
                    .filter(Boolean)
                    .join(" ");
                  if (!value) value = displayName || "Not set";
                  break;
                }

                case 24: {
                  const rawGender = identity?.gender;
                  value = rawGender
                    ? rawGender.charAt(0).toUpperCase() +
                      rawGender.slice(1).toLowerCase()
                    : "Not set";
                  break;
                }

                case 25: {
                  const nickname = (
                    user?.userNickname ||
                    userProfile?.nickname ||
                    ""
                  ).trim();
                  value = nickname.length > 0 ? nickname : "Set a Nickname";
                  break;
                }

                case 26: {
                  const raw = identity?.dob || userProfile?.dob;
                  if (raw) {
                    const parts = raw.includes("-")
                      ? raw.split("-")
                      : raw.split("_");
                    if (parts.length === 3) {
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
                      const month = monthMap[parts[1]] || "Unk";
                      value = `${month} **, **`;
                    } else {
                      value = raw;
                    }
                  }
                  break;
                }
              }
            }

            if (
              value === "Not set" &&
              item.field &&
              userProfile?.[item.field]
            ) {
              value = userProfile[item.field];
            } else if (value === "Not set" && item.value !== undefined) {
              value = item.value;
            } else if (value === "Not set" && identity) {
              if (item.field && identity[item.field]) {
                value = identity[item.field];
              }
            }

            if (value === "Not set" && item.field) {
              const fallbackCandidates = [
                userProfile?.[item.field],
                userProfile?.phone,
                userProfile?.mobile,
                user?.[item.field],
                user?.phone,
                user?.mobile,
                identity?.[item.field],
                identity?.phone,
                identity?.mobile,
              ];
              const found = fallbackCandidates.find(
                (v) => v !== undefined && v !== null && String(v).trim() !== ""
              );
              if (found) value = found.startsWith("0") ? found : `0${found}`;
            }

            if (item.transform === "slice1" && typeof value === "string") {
              value = value.slice(1);
            }
            if (value === null || value === undefined) value = "Not set";

            return (
              <ProfItemBtn
                key={item.id}
                title={item.title}
                value={value}
                showArrow={item.showArrow !== false}
                isEditable={!!item.screen}
                onEditPress={() => {
                  if (item.screen) navigation.navigate(item.screen);
                }}
              />
            );
          })}
        </ThemedCard>
      </View>
    );
  };

  return (
    <NetToastHandler mode="full">
      <ProfileCard />
      <Spacer height={10} />
      {profileItems.map((_, idx) => renderSection(idx + 1, idx))}
    </NetToastHandler>
  );
};

const styles = StyleSheet.create({
  section: {
    borderRadius: 10,
    paddingHorizontal: spacing.pH16,
  },
});

export default memo(ProfItemLs);
