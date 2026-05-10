import React, { useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, Pressable } from "react-native";
import transactionData from "../../../assets/data/transactionBox.json";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import { Colors } from "../../constants/Colors";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";

const TransactionBox = () => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    setTransactions(transactionData);
  }, []);

  const shouldTint = (filename) => {
    return filename === "toBank.png" || filename === "toMoniespring.png";
  };

  return (
    <ThemedCard style={[styles.transactionContainer]}>
      {transactions.map((item) => (
        <Pressable
          key={item.id}
          style={styles.box}
          onPress={() => console.log(item.title)}
        >
          <View style={styles.iconWrapper}>
            <Image
              source={getImageSource(item.icon)}
              style={[styles.icon, shouldTint(item.icon) && styles.tintIcon]}
            />
          </View>
          <ThemedText style={styles.label}>{item.title}</ThemedText>
        </Pressable>
      ))}
    </ThemedCard>
  );
};

// Map icon names to images
const getImageSource = (filename) => {
  switch (filename) {
    case "toBank.png":
      return require("../../../assets/images/iconlist/toBank.png");
    case "toMoniespring.png":
      return require("../../../assets/images/iconlist/toMoniespring.png");
    case "fundWallet.png":
      return require("../../../assets/images/iconlist/fundWallet.png");
    default:
      return null;
  }
};

const styles = StyleSheet.create({
  transactionContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderRadius: 10,
    padding: spacing.pH10,
    width: "100%",
  },
  box: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  iconWrapper: {
    padding: spacing.pH6,
  },
  icon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  tintIcon: {
    tintColor: Colors.primary,
  },
  label: {
    fontSize: FontSizes.xxs,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    marginTop: 4,
  },
});

export default TransactionBox;
