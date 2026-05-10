import React, { useRef, useEffect, useMemo } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
} from "react-native";

import { spacing } from "../../utils/responsive/Spacing";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedGray from "../../components/themedui/ThemedGray";
import { FormatPhoneNum } from "../amountbox/utils/PhoneUtils";
import Spacer from "../../components/themedui/Spacer";
import { Colors } from "../../constants/Colors";
import FontSizes from "../../constants/FontSize";
import { TrashIcon } from "../icons/globalicons/ExtraIcons";
import { DismissIc } from "../icons/globalicons/ExtraIcons";

const MAX_ITEMS = 5;

export default function RecentNum({
  inputValue = "",
  recentList = [],
  userMobile,
  onSelectNumber = () => {},
  showDropdown = false,
  setActiveId,
}) {
  const theme = useThemeColors();
  const dropdownAnim = useRef(new Animated.Value(0)).current;

  const normalizedInput = inputValue.replace(/\s+/g, "");


  const updatedRecentList = useMemo(
    () =>
      (Array.isArray(recentList) ? recentList : []).map((item) =>
        item?.id === "1" ? { ...item, number: userMobile ?? "" } : item
      ),
    [recentList, userMobile]
  );

  // Filter by input and cap to MAX_ITEMS
  const filteredNumbers = useMemo(() => {
    const filtered = updatedRecentList.filter((item) => {
      const cleanNum = (item.number ?? "").replace(/\s+/g, "");
      return normalizedInput === "" || cleanNum.includes(normalizedInput);
    });
    return filtered.slice(0, MAX_ITEMS);
  }, [updatedRecentList, normalizedInput]);

  useEffect(() => {
    if (showDropdown && filteredNumbers.length > 0) {
      Animated.timing(dropdownAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(dropdownAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [showDropdown, filteredNumbers.length, dropdownAnim]);

  if (!showDropdown || filteredNumbers.length === 0) return null;

  const renderItem = ({ item }) => (
    <TouchableOpacity
      key={String(item.id)}
      style={styles.recentItem}
      onPress={() => {
        onSelectNumber(item.number);
      }}
      activeOpacity={0.7}
    >
      <View style={styles.numberBlock}>
        <ThemedGray style={styles.numberText}>
          {FormatPhoneNum(item.number)}
        </ThemedGray>
        <ThemedGray
          style={[styles.labelText, item.id === "1" && styles.servProMe]}
        >
          {item.label}
        </ThemedGray>
      </View>

      {item.id !== "1" && (
        <View style={styles.dateBlock}>
          <ThemedGray style={styles.dateText}>{item.date}</ThemedGray>
          <TouchableOpacity
            onPress={() => {
              /* implement per-item delete if needed */
            }}
          >
            <DismissIc />
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  const listFooter = () => (
    <>
      {filteredNumbers.length > 0 && (
        <TouchableOpacity
          style={styles.deleteAll}
          onPress={() => {
            /* implement delete all if needed */
          }}
        >
          <TrashIcon style={{ marginRight: 5 }} />
          <Text style={[styles.deleteText, { color: Colors.gray }]}>
            Delete All
          </Text>
        </TouchableOpacity>
      )}
      <Spacer height={10} />
    </>
  );

  return (
    <Animated.View
      style={[
        styles.dropdown,
        {
          opacity: dropdownAnim,
          transform: [
            {
              scale: dropdownAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.9, 1],
              }),
            },
          ],
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}
    >
      <ThemedCard style={styles.cont}>
        <FlatList
          data={filteredNumbers}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled" // <<< allow child onPress to be handled before keyboard dismissal
          scrollEnabled={false} // max items limited to MAX_ITEMS so no scroll needed
          ListFooterComponent={listFooter}
        />
      </ThemedCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dropdown: {
    position: "absolute",
    top: spacing.pV100 - 16,
    left: 0,
    right: 0,
    borderRadius: 10,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cont: {
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },

  recentItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.pV8,
    paddingHorizontal: spacing.pH16,
  },
  numberBlock: {
    flexDirection: "row",
    alignItems: "center",
  },
  numberText: {
    fontSize: FontSizes.xs,
    marginRight: 10,
  },
  labelText: {},
  servProMe: {
    color: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 1,
    borderRadius: 20,
    backgroundColor: Colors.tint,
  },
  dateBlock: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateText: {
    fontSize: 12,
    marginRight: 8,
  },
  deleteAll: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  deleteText: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
});
