
// components/springcash/SpringCashCard.jsx
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import FontSizes from "../../../constants/FontSize";
import styles from "../styles/SpringHisStyle";


export default function SpringcashBalHeader({ available = "₦0.00", onHowToPress = () => {}, style }) {
  return (
    <View style={[styles.springcashCard, style]}>
      <View style={styles.springcashrow}>
        <Image
          source={require("../../../../assets/images/iconlist/spring_cash.png")}
          style={styles.springcardicon}
        />
        <Text style={styles.springcashavila}>Available Springcash </Text>
      </View>

      <Text style={styles.springcashAmnt}> {available}</Text>

      <ThemedBtn
        title={"How to use"}
        width={"40%"}
        type="outline"
        style={styles.springHowto}
        fontSize={FontSizes.sm}
        paddingVertical={8}
        onPress={onHowToPress}
      />
    </View>
  );
}

