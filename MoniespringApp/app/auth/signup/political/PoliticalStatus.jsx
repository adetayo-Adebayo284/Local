import React, { useState, useRef, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";

import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";
import { useThemeColors } from "../../../context/useThemeColors";
import ThemedGray from "../../../components/themedui/ThemedGray";
import ThemedDivider from "../../../components/themedui/ThemedDivider";

const PoliticalStatus = ({
  isPep,

  positionHeld,
  onPepChange,
  onPoliticalPeriodChange,
  politicalPeriod,
  onPressPosition,
  onExpand,
  onCollapse,
}) => {
  const [shouldRenderBox, setShouldRenderBox] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (isPep) {
      setShouldRenderBox(true);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onExpand?.();
      });
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 20,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShouldRenderBox(false);
        onCollapse?.();
      });
    }
  }, [isPep, onExpand, onCollapse]);

  return (
    <>
      {/* Box 1 */}
      <ThemedCard style={styles.box}>
        <ThemedText style={styles.title}>
          Are you or any of your relatives a Politically Exposed Person?
        </ThemedText>
        <View style={styles.radioGroup}>
          <RadioButton
            label="Yes, I am"
            selected={isPep}
            onSelect={() => onPepChange(true)}
          />
          <RadioButton
            label="No, I'm not"
            selected={!isPep}
            onSelect={() => onPepChange(false)}
          />
        </View>
      </ThemedCard>

      {/* Box 2: visible if isPep */}
      {isPep && (
        <Animated.View
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        >
          <ThemedCard style={styles.box}>
            <ThemedText style={styles.title}>
              When were you or your relatives a PEP?
            </ThemedText>

            <View style={styles.radioGroup}>
              <RadioButton
                label="Current"
                selected={politicalPeriod === "current"}
                onSelect={() => onPoliticalPeriodChange("current")}
              />
              <RadioButton
                label="Past"
                selected={politicalPeriod === "past"}
                onSelect={() => onPoliticalPeriodChange("past")}
              />
            </View>

            <ThemedDivider width="100%" style={styles.divider} />
            <Pressable style={styles.placeholder} onPress={onPressPosition}>
              {positionHeld ? (
                <ThemedText
                  style={[styles.placeholderText, styles.selectedPosition]}
                >
                  {positionHeld}
                </ThemedText>
              ) : (
                <ThemedGray style={styles.placeholderText}>
                  Please select Position held
                </ThemedGray>
              )}
            </Pressable>
          </ThemedCard>
        </Animated.View>
      )}
    </>
  );
};

const RadioButton = ({ label, value, selected, onSelect }) => {
  const theme = useThemeColors();

  return (
    <Pressable style={styles.radioBtn} onPress={() => onSelect(value)}>
      <View
        style={[styles.radioCircle, selected && styles.radioCircleSelected]}
      >
        {selected && <View style={styles.radioDot} />}
      </View>
      <Text style={[styles.radioLabel, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
  },
  box: {
    borderRadius: 10,
    padding: spacing.pV16,
    marginBottom: spacing.pV16,
  },
  title: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    marginBottom: spacing.pV8,
  },
  radioGroup: {
    flexDirection: "row",
    gap: 16,
    marginTop: 10,
  },
  radioBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    borderColor: Colors.primary,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  radioLabel: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  divider: {
    height: 1,
    backgroundColor: "#ccc",
    marginVertical: 12,
  },
  placeholder: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  placeholderText: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.md,
  },
  selectedPosition: {
    fontFamily: "Poppins-Bold",
    fontSize: FontSizes.lg,
  },
});

export default PoliticalStatus;
