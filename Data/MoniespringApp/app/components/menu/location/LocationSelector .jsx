import React from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import ThemedIcons from "../../themedui/ThemedIcons";
import ThemedGray from "../../themedui/ThemedGray";
import ThemedText from "../../themedui/ThemedText";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";

export const RightArrow =
  "M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z";

const LocationSelector = ({
  label,
  onPress,
  value = "Choose an option",
  highlightSelected = false,
}) => {
  const isSelected =
    highlightSelected &&
    value !== "Choose a state" &&
    value !== "Choose an LGA" &&
    value !== "Choose a city" &&
    value !== "Choose an option";

  const textStyles = [
    styles.selectText,
    isSelected && {
      fontFamily: "Poppins-Bold",
      fontSize: FontSizes.sm,
    },
  ];

  const RenderedText = isSelected ? ThemedText : ThemedGray;
  return (
    <TouchableOpacity
      style={styles.selectRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <RenderedText style={textStyles}>{value}</RenderedText>
      <ThemedIcons
        pathData={RightArrow}
        size={24}
        strokeWidth={0}
        style={{
          marginLeft: 4,
          transform: [{ rotate: "-90deg" }, { translateY: -3 }],
        }}
        color="#9e98b3"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
 selectRow: {
  width: "100%",
  borderBottomWidth: 1,
  borderBottomColor: "rgba(0, 0, 0, 0.05)",
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 8,
  minHeight: 44,      
},
selectText: {
  flex: 1,
  marginRight: 8,
  fontSize: FontSizes.md, 
  includeFontPadding: false,
  textAlignVertical: "center",
},

});

export default LocationSelector;
