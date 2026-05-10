import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import styles from "../styles/FeedbackTypeStyle";
import AmountHeader from "../../../../components/amountbox/AmountHeader";
import Spacer from "../../../../components/themedui/Spacer";
import { useThemeColors } from "../../../../context/useThemeColors";
import { Colors } from "../../../../constants/Colors";

const FormFeedbackType = ({ options, selected, onToggle }) => {
  const theme = useThemeColors();

  return (
    <>
      <AmountHeader title="Type" style={styles.sectionLabel} />

      <Spacer height={10} />

      <View style={styles.chipsRow}>
        {options.map((type) => {
          const isSelected = selected.includes(type);

          return (
            <TouchableOpacity
              key={type}
              onPress={() => onToggle(type)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? theme.constColor // selected background
                    : theme.bgPrimary, // unselected background
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? Colors.white : theme.text },
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
};

export default FormFeedbackType;
