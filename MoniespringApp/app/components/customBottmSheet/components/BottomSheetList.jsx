// BottomSheetList.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  Pressable,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import ThemedText from "../../themedui/ThemedText";
import { spacing } from "../../../utils/responsive/Spacing";
import { useThemeColors } from "../../../context/useThemeColors";
import FontSizes from "../../../constants/FontSize";
import { Colors } from "../../../constants/Colors";

/**
 * Props:
 * - data: array
 * - keyExtractor: fn
 * - showImage: boolean (left)
 * - imageKey: string (property name on item for image source)
 * - showRadio: boolean (right)
 * - selectedId: controlled selected id (optional)
 * - defaultSelectedId: initial selected id if uncontrolled
 * - onSelect: fn(item)
 * - renderItemOverride: fn({item, index, onPress}) -> node
 * - itemTitleKey: string (defaults to 'name' or item.title)
 * - contentContainerStyle
 * - listAlignItems: for aligning items
 * - closeDelay: small delay (ms) before firing onSelect
 * - selectedBorderWidth: border width for selected item (DEFAULT = 0)
 */
export default function BottomSheetList({
  data = [],
  keyExtractor,
  showImage = false,
  imageKey = "flag",
  showRadio = false,
  selectedId: controlledSelectedId,
  defaultSelectedId = null,
  onSelect,
  renderItemOverride,
  itemTitleKey = "name",
  contentContainerStyle,
  listAlignItems = "center",
  closeDelay = 0,
  selectedBorderWidth = 1,
}) {
  const theme = useThemeColors();
  const [selectedId, setSelectedId] = useState(defaultSelectedId);
  const pendingTimerRef = useRef(null);

  useEffect(() => {
    // keep internal selected in sync if parent provides a controlled value
    if (typeof controlledSelectedId !== "undefined") {
      setSelectedId(controlledSelectedId);
    }
  }, [controlledSelectedId]);

  // cleanup pending timer on unmount
  useEffect(() => {
    return () => {
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
    };
  }, []);

  const handleSelect = (item) => {
    const id = item?.id ?? item?.key ?? item?.name ?? item?.value ?? null;

    // IMPORTANT: always update local state immediately so the UI shows the
    // selected state (optimistic) even if the component is controlled.
    // This prevents the "only-first-tap-shows" bug when the parent updates
    // or closes the sheet asynchronously.
    setSelectedId(id);

    // clear any pending timer (prevents multiple triggers)
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }

    const delay = Math.max(0, Number(closeDelay) || 0);

    if (delay === 0) {
      onSelect?.(item);
    } else {
      pendingTimerRef.current = setTimeout(() => {
        pendingTimerRef.current = null;
        onSelect?.(item);
      }, delay);
    }
  };

  const renderDefaultItem = ({ item, index }) => {
    const title = item[itemTitleKey] ?? item.title ?? String(item?.name ?? "");
    const id = item?.id ?? item?.key ?? item?.name ?? item?.value ?? index;
    const isSelected = String(selectedId) === String(id);

    return (
      <Pressable
        onPress={() => handleSelect(item)}
        style={[
          styles.item,
          { alignItems: listAlignItems },

          // Selected styling (applies selectedBorderWidth if given)
          isSelected && {
            borderColor: theme.constColor,
            borderWidth: selectedBorderWidth || undefined,
            borderRadius: 10,
            paddingVertical:
              spacing.pV12 -
              (selectedBorderWidth ? Number(selectedBorderWidth) : 0),
            paddingHorizontal:
              spacing.pH8 -
              (selectedBorderWidth ? Number(selectedBorderWidth) : 0),
          },
        ]}
      >
        {showImage && item[imageKey] ? (
          <Image source={item[imageKey]} style={styles.leftImage} />
        ) : (
          showImage && <View style={styles.leftPlaceholder} />
        )}

        <ThemedText style={[styles.itemTitle, { flex: 1 }]} numberOfLines={1}>
          {title}
        </ThemedText>

        {showRadio && (
          <TouchableOpacity
            onPress={() => handleSelect(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            style={styles.radioWrap}
          >
            <View
              style={[
                styles.radioOuter,
                isSelected && {
                  borderColor: theme.constColor,
                },
              ]}
            >
              {isSelected && (
                <Image
                  source={require("../../../../assets/images/iconlist/check.png")}
                  style={styles.checkmark}
                  resizeMode="contain"
                />
              )}
            </View>
          </TouchableOpacity>
        )}
      </Pressable>
    );
  };

  return (
    <FlatList
      data={data}
      initialNumToRender={10}
      keyExtractor={
        keyExtractor ||
        ((item, idx) => (item?.id ?? item?.key ?? item?.name ?? idx) + "")
      }
      contentContainerStyle={[styles.listContent, contentContainerStyle]}
      renderItem={({ item, index }) =>
        renderItemOverride
          ? renderItemOverride({
              item,
              index,
              onPress: () => handleSelect(item),
            })
          : renderDefaultItem({ item, index })
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: spacing.pV8,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.pV12,
    paddingHorizontal: spacing.pH8,
    marginBottom:spacing.pV8
  },
  checkmark: {
    width: 20,
    height: 20,
  },
  leftImage: {
    width: spacing.pH28,
    height: spacing.pH28,
    borderRadius: spacing.pH24 / 2,
    marginRight: spacing.pH14,
    resizeMode: "cover",
  },
  leftPlaceholder: {
    width: spacing.pH28,
    height: spacing.pH28,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  radioWrap: {
    paddingLeft: 12,
  },
  radioOuter: {
    width: spacing.pH16,
    height: spacing.pH16,
    borderRadius: 9,
    borderWidth: 1.6,
    alignItems: "center",
    justifyContent: "center",
    borderColor: Colors.gray,
  },
});
