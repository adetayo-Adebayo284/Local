import React, { useState, useMemo, useEffect } from "react";
import { View, Text, Pressable, Animated, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useThemeColors } from "../../../../context/useThemeColors";
import { Colors } from "../../../../constants/Colors";
import { CheckCircleIc } from "../../../../components/icons/IconsMap";
import { isActive, currency } from "../utils/helpers";
import ThemedView from "../../../../components/themedui/ThemedView";
import ThemedText from "../../../../components/themedui/ThemedText";
import ThemedGray from "../../../../components/themedui/ThemedGray";

import KeyRow from "./KeyRow";
import styles from "../styles/style";

const AccountLimitCard = ({
  item,
  activeTier,
  defaultOpen = false,
  hasBvn,
  hasNin,
  identitySource,
  showProgress = true,
  expandRequirements = false,
  pressable = true,
}) => {
  const theme = useThemeColors();
  const navigation = useNavigation();

  // initial open respects expandRequirements OR defaultOpen
  const initialOpen = defaultOpen || expandRequirements;
  const [open, setOpen] = useState(initialOpen);
  const anim = useMemo(
    () => new Animated.Value(initialOpen ? 1 : 0),
    [initialOpen]
  );

  const toggle = () => {
    if (!pressable || expandRequirements) return;
    const to = open ? 0 : 1;
    Animated.timing(anim, {
      toValue: to,
      duration: 180,
      useNativeDriver: true,
    }).start();
    setOpen(!open);
  };

  useEffect(() => {
    if (initialOpen) {
      setOpen(true);
      Animated.timing(anim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOpen]);

  // KEEP THIS: decides the primary ID (nin/bvn) for Tier 1 rendering
  const primary = useMemo(() => {
    if (identitySource === "nin") return "nin";
    if (identitySource === "bvn") return "bvn";
    if (hasNin) return "nin";
    if (hasBvn) return "bvn";
    return null;
  }, [identitySource, hasNin, hasBvn]);

  const filled = isActive(item.Tier, activeTier);
  const isCurrent = item.Tier === (activeTier ?? 1);

  // choose wrapper (Pressable when pressable, otherwise plain View)
  const Wrapper = pressable ? Pressable : View;
  const wrapperProps = pressable
    ? {
        onPress: toggle,
        style: styles.cardPressable,
        accessibilityRole: "button",
      }
    : { style: styles.cardPressable };

  return (
    <Wrapper {...wrapperProps}>
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: theme.bgSecondary },
          !showProgress ? { paddingLeft: 16 } : { paddingLeft: 56 },
        ]}
      >
        {/* left column (badge + progress) — only if showProgress */}
        {showProgress && (
          <View style={styles.leftColumn}>
            <ThemedView style={[styles.badgeWrap]}>
              <CheckCircleIc
                color={filled ? theme.constColor : Colors.tintLightest}
                size={26}
              />
            </ThemedView>

            <View style={styles.barWrap}>
              <View
                style={[styles.barTrack, { backgroundColor: theme.bgPrimary }]}
              />
              <View
                style={[
                  styles.barFill,
                  filled
                    ? { backgroundColor: theme.constColor, height: "100%" }
                    : { backgroundColor: Colors.tintLightest, height: "14%" },
                ]}
              />
            </View>
          </View>
        )}

        {/* content */}
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <View>
              <ThemedText style={styles.cardTitle}>Tier {item.Tier}</ThemedText>
              <ThemedGray style={styles.cardSubtitle}>
                Limits & requirements
              </ThemedGray>
            </View>

            {isCurrent ? (
              <View
                style={[styles.currentPill, { backgroundColor: theme.tint }]}
              >
                <Text
                  style={[styles.currentPillText, { color: theme.constColor }]}
                >
                  CURRENT
                </Text>
              </View>
            ) : item.Tier === activeTier + 1 ? (
              <View
                style={[
                  styles.currentPill,
                  { backgroundColor: theme.constColor },
                ]}
              >
                <Text style={[styles.currentPillText, { color: "white" }]}>
                  YOUR NEXT TIER
                </Text>
              </View>
            ) : null}
          </View>

          <ThemedView style={styles.innerBox}>
            <KeyRow
              label="Daily Transaction Limit"
              value={currency(item.dailyLimit)}
            />
            <KeyRow label="Maximum Balance" value={currency(item.maxBalance)} />
          </ThemedView>

          {/* Requirements — full original logic (kept intact) */}
          {open && (
            <View style={styles.requirementsWrap}>
              <ThemedGray style={styles.reqTitle}>Requirements</ThemedGray>

              {item.Tier === 1 ? (
                <>
                  {primary ? (
                    <View style={styles.reqRow}>
                      <View
                        style={[
                          styles.reqDot,
                          {
                            backgroundColor: theme.constColor,
                            borderColor: theme.constColor,
                          },
                        ]}
                      />
                      <View style={styles.reqTextRow}>
                        <ThemedGray style={styles.reqTextNoFlex}>
                          {primary === "nin" ? "NIN" : "BVN"}
                        </ThemedGray>
                        <View style={styles.verifiedWrap}>
                          <Image
                            source={require("../../../../../assets/images/iconlist/cs_oc_complete_increase_icon.png")}
                            style={styles.verifiedIcon}
                            resizeMode="contain"
                          />
                          <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.reqRow}>
                      <ThemedGray style={styles.reqText}>
                        Verify BVN or Verify NIN
                      </ThemedGray>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          navigation.navigate("SignIDveri", {
                            upgradeFlow: true,
                            from: "AccountLimit",
                          });
                        }}
                        style={[
                          styles.verifyNowBtn,
                          { borderColor: theme.constColor },
                        ]}
                      >
                        <Text
                          style={[
                            styles.verifyNowText,
                            { color: theme.constColor },
                          ]}
                        >
                          Verify now
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </>
              ) : item.Tier === 2 ? (
                <>
                  <View style={styles.reqRow}>
                    <View
                      style={[
                        styles.reqDot,
                        hasBvn
                          ? {
                              backgroundColor: theme.constColor,
                              borderColor: theme.constColor,
                            }
                          : {
                              backgroundColor: theme.bgSecondary,
                              borderColor: Colors.tintLightest,
                            },
                      ]}
                    />
                    <View style={styles.reqTextRow}>
                      {hasBvn ? (
                        <ThemedText style={[styles.reqTextNoFlex]}>
                          BVN
                        </ThemedText>
                      ) : (
                        <ThemedGray
                          style={[styles.reqTextNoFlex, { color: theme.gray }]}
                        >
                          BVN
                        </ThemedGray>
                      )}
                      {hasBvn ? (
                        <View style={styles.verifiedWrap}>
                          <Image
                            source={require("../../../../../assets/images/iconlist/cs_oc_complete_increase_icon.png")}
                            style={styles.verifiedIcon}
                            resizeMode="contain"
                          />
                          <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                      ) : (
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            navigation.navigate("SignIDveri", {
                              upgradeFlow: true,
                              from: "AccountLimit",
                              focus: "bvn",
                            });
                          }}
                          style={[
                            styles.verifyNowBtn,
                            { borderColor: theme.constColor },
                          ]}
                        >
                          <Text
                            style={[
                              styles.verifyNowText,
                              { color: theme.constColor },
                            ]}
                          >
                            Verify BVN now
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>

                  <View style={styles.reqRow}>
                    <View
                      style={[
                        styles.reqDot,
                        hasNin
                          ? {
                              backgroundColor: theme.constColor,
                              borderColor: theme.constColor,
                            }
                          : {
                              backgroundColor: theme.bgSecondary,
                              borderColor: Colors.tintLightest,
                            },
                      ]}
                    />
                    <View style={styles.reqTextRow}>
                      {hasNin ? (
                        <ThemedText style={[styles.reqTextNoFlex]}>
                          NIN
                        </ThemedText>
                      ) : (
                        <ThemedGray
                          style={[styles.reqTextNoFlex, { color: theme.gray }]}
                        >
                          NIN
                        </ThemedGray>
                      )}
                      {hasNin ? (
                        <View style={styles.verifiedWrap}>
                          <Image
                            source={require("../../../../../assets/images/iconlist/cs_oc_complete_increase_icon.png")}
                            style={styles.verifiedIcon}
                            resizeMode="contain"
                          />
                          <Text style={styles.verifiedText}>Verified</Text>
                        </View>
                      ) : (
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            navigation.navigate("SignIDveri", {
                              upgradeFlow: true,
                              from: "AccountLimit",
                              focus: "nin",
                            });
                          }}
                          style={[
                            styles.verifyNowBtn,
                            { borderColor: theme.constColor },
                          ]}
                        >
                          <Text
                            style={[
                              styles.verifyNowText,
                              { color: theme.constColor },
                            ]}
                          >
                            Verify NIN now
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </>
              ) : (
                item.requirements?.map((r, i) => (
                  <View style={styles.reqRow} key={i}>
                    <View
                      style={[
                        styles.reqDot,
                        filled
                          ? {
                              backgroundColor: theme.constColor,
                              borderColor: theme.constColor,
                            }
                          : {
                              backgroundColor: theme.bgSecondary,
                              borderColor: Colors.tintLight,
                            },
                      ]}
                    />
                    <ThemedGray
                      style={[styles.reqText, !filled && { color: theme.gray }]}
                    >
                      {r}
                    </ThemedGray>
                  </View>
                ))
              )}
            </View>
          )}

          {!expandRequirements && (
            <View style={styles.cardFooter}>
              <Text style={[styles.footerAction, { color: theme.constColor }]}>
                {open ? "Hide requirements" : "View requirements"}
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    </Wrapper>
  );
};

export { AccountLimitCard };
export default AccountLimitCard;
