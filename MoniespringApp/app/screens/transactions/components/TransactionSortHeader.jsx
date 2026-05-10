// TransactionSortHeader.js
import React, {
  useRef,
  forwardRef,
  useEffect,
  useImperativeHandle,
} from "react";
import { View, StyleSheet, Pressable, Animated, Easing } from "react-native";

import { ArrowDownIc } from "../../../components/icons/IconsMap";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedGray from "../../../components/themedui/ThemedGray";
import { useThemeColors } from "../../../context/useThemeColors";
import FontSizes from "../../../constants/FontSize";
import { spacing } from "../../../utils/responsive/Spacing";

const SortItem = forwardRef(({ title, onPress, applyColor, isActive }, ref) => {
  const theme = useThemeColors();
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const localRef = useRef(null);

  useImperativeHandle(ref, () => localRef.current);

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: isActive ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.inOut(Easing.ease),
    }).start();
  }, [isActive]);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const colorToUse = applyColor ? theme.constColor : undefined;

  return (
    <Pressable
      ref={localRef}
      style={[styles.statusItem, { color: theme.text }]}
      onPress={onPress}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <ThemedGray
        style={[styles.statusText, { color: colorToUse ?? theme.gray }]}
      >
        {title}
      </ThemedGray>

      <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
        <ArrowDownIc width={14} height={14} color={colorToUse ?? theme.gray} />
      </Animated.View>
    </Pressable>
  );
});

const TransactionSortHeader = ({
  labelTitle = "",
  statusTitle = "",
  labelOnPress,
  statusOnPress,
  labelRef,
  statusRef,
  labelColor = true,
  statusColor = true,
  activeRef,
  modalVisible,
}) => {
  const theme = useThemeColors();

  return (
    <ThemedCard style={styles.header}>
      <View style={styles.subDetails}>
        <View style={styles.statusRow}>
          <SortItem
            title={labelTitle}
            onPress={labelOnPress}
            applyColor={labelColor}
            ref={labelRef}
            isActive={activeRef === labelRef && modalVisible}
          />
          <SortItem
            title={statusTitle}
            onPress={statusOnPress}
            applyColor={statusColor}
            ref={statusRef}
            isActive={activeRef === statusRef && modalVisible}
          />
        </View>
      </View>
    </ThemedCard>
  );
};

export default TransactionSortHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: "column",
    padding: spacing.pH10,
    zIndex: 3,
  },
  subDetails: {
    alignItems: "center",
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "65%",
  },
  statusItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  sortsta: {},
  statusText: {
    fontSize: FontSizes.sm,
    marginRight: 5,
  },
});
