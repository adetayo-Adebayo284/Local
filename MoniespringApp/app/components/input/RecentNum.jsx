import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColors } from "../../context/useThemeColors";
import ThemedCard from "../themedui/ThemedCard";
import ThemedGray from "../themedui/ThemedGray";
import { Colors } from "../../constants/Colors";

const RecentNum = ({ inputValue, onSelectNumber, recentList, userMobile }) => {
  const theme = useThemeColors();
  const normalizedInput = inputValue.replace(/\s+/g, "");

  // Format phone number for display
  const formatNumber = (num) => {
    return num
      .replace(/[^\d]/g, "")
      .slice(0, 11)
      .replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3");
  };

  // Inject user mobile for the 'me' entry (id === '1')
  const modifiedList = recentList.map((item) => {
    if (item.id === "1" && userMobile) {
      return {
        ...item,
        number: formatNumber(userMobile),
      };
    }
    return item;
  });

  const filteredNumbers = modifiedList.filter((item) => {
    const cleanNum = item.number.replace(/\s+/g, "");
    return normalizedInput === "" || cleanNum.includes(normalizedInput);
  });

  if (filteredNumbers.length === 0) return null;

  return (
    <ThemedCard style={styles.container}>
      {filteredNumbers.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.recentItem}
          onPress={() => onSelectNumber(item.number)}
        >
          <View style={styles.numberBlock}>
            <ThemedGray style={styles.numberText}>{item.number}</ThemedGray>
            <ThemedGray
              style={[styles.labelText, item.id === "1" && styles.servProMe]}
            >
              {item.label}
            </ThemedGray>
          </View>
          {item.id !== "1" && (
            <View style={styles.dateBlock}>
              <Text style={styles.dateText}>{item.date}</Text>
              <TouchableOpacity>
                <Ionicons name="close" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      ))}

      {filteredNumbers.length > 0 && (
        <TouchableOpacity style={styles.deleteAll}>
          <Ionicons
            name="trash-outline"
            size={16}
            color="#888"
            style={{ marginRight: 5 }}
          />
          <Text style={styles.deleteText}>Delete All</Text>
        </TouchableOpacity>
      )}
    </ThemedCard>
  );
};

export default RecentNum;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 200,
    left: 0,
    right: 0,
    borderRadius: 5,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    zIndex: 2,
  },

  servProMe: {
    color: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 1,
    borderRadius: 20,
    backgroundColor: "#e6f0ff",
  },

  recentItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  numberBlock: {
    flexDirection: "row",
    alignItems: "center",
  },
  numberText: {
    fontSize: 16,
    marginRight: 10,
  },
  labelText: {},
  dateBlock: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateText: {
    fontSize: 12,
    color: "#888",
    marginRight: 8,
  },
  deleteAll: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  deleteText: {
    color: "#888",
  },
});
