// TrnsRcpFooter.jsx
import { Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../../context/useThemeColors";
import ThemedCard from "../../../components/themedui/ThemedCard";
import {
  GalleryIc,
  Printeric,
} from "../../../components/icons/globalicons/ExtraIcons";
import ThemedDivider from "../../../components/themedui/ThemedDivider";

import styles from "../styles/TransactionStyles";

export default function TrnsRcpFooter({ onSharePress }) {
  const theme = useThemeColors();

  return (
    <ThemedCard style={[styles.trFooter]}>
      <TouchableOpacity
        style={styles.tReciptbtn}
        activeOpacity={0.8}
        onPress={onSharePress} // <--- invoke handler passed from parent
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <GalleryIc style={styles.tReciptbtIcon} />
        <Text style={[styles.tReciptbtnText, { color: theme.text }]}>
          Share as image
        </Text>
      </TouchableOpacity>

      <View style={styles.divider}></View>
      <TouchableOpacity
        style={styles.tReciptbtn}
        activeOpacity={0.8}
        onPress={() => console.log("Save Document")}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Printeric style={styles.tReciptbtIcon} />
        <Text style={styles.tReciptbtnText}>Save as PDF</Text>
      </TouchableOpacity>
    </ThemedCard>
  );
}
