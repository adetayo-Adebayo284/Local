import React from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Dimensions,
} from "react-native";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedText from "../../../components/themedui/ThemedText";
import { useThemeColors } from "../../../context/useThemeColors";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";

const SCREEN_HEIGHT = Dimensions.get("window").height;

export default function DropdownModal({
  visible,
  onClose,
  anchorY,
  options,
  columns = 1,
  onSelect,
  selected,
}) {
  if (!visible) return null;

  const theme = useThemeColors();

  const baseOffset = -89;
  const estimatedItemHeight = columns > 1 ? 70 : 50;
  const estimatedHeight =
    Math.ceil(options.length / columns) * estimatedItemHeight;

  let calculatedTop = anchorY + baseOffset;
  if (calculatedTop + estimatedHeight > SCREEN_HEIGHT - 10) {
    calculatedTop = SCREEN_HEIGHT - estimatedHeight - 10;
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <ThemedCard style={[styles.modalCard, { top: calculatedTop }]}>
        <FlatList
          data={options}
          keyExtractor={(item, index) => index.toString()}
          numColumns={3}
          renderItem={({ item }) => {
            const isSelected = selected === item;
            return (
              <TouchableOpacity
                style={[
                  styles.categoryButton,
                  {
                    backgroundColor: isSelected
                      ? theme.constColor
                      : theme.bgPrimary,
                  },
                ]}
                onPress={() => {
                  if (isSelected) {
                    onClose();
                  } else {
                    onSelect(item);
                    onClose();
                  }
                }}
              >
                <ThemedText
                  style={[
                    styles.optionText,
                    { color: isSelected ? "#fff" : theme.gray },
                  ]}
                >
                  {item}
                </ThemedText>
              </TouchableOpacity>
            );
          }}
        />
      </ThemedCard>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    zIndex: 2,
  },
  modalCard: {
    position: "absolute",
    left: 0,
    right: 0,
    padding: spacing.pH10,
    zIndex: 3,
    borderBottomRightRadius: 14,
    borderBottomLeftRadius: 14,
  },
  categoryButton: {
    flex: 1 / 3,
    margin: 6,
    paddingVertical: spacing.pV10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: {
    fontSize: FontSizes.xs,
    textAlign: "center",
  },
});
