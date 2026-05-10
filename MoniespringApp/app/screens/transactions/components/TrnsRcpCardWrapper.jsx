import React from "react";
import { ImageBackground, Image } from "react-native";
import styles from "../styles/TransactionStyles";

export default function TrnsRcpCardWrapper({ children }) {
  return (
    <ImageBackground
      source={require("../../../../assets/images/iconlist/receipt_bg.png")}
      style={styles.tReciptImgCard}
      imageStyle={{ resizeMode: "stretch", borderRadius: 20 }}
    >
      {/* Watermarks */}
      <Image
        source={require("../../../../assets/images/iconlist/watermark.png")}
        style={[styles.watermark, { top: -40, left: 10, zIndex: 1 }]}
      />
      <Image
        source={require("../../../../assets/images/iconlist/watermark.png")}
        style={[styles.watermark, { top: 10, left: 140 }]}
      />
      <Image
        source={require("../../../../assets/images/iconlist/watermark.png")}
        style={[styles.watermark, { top: 150, left: 10 }]}
      />
      <Image
        source={require("../../../../assets/images/iconlist/watermark.png")}
        style={[styles.watermark, { bottom: -20, right: 20 }]}
      />
      {children}
    </ImageBackground>
  );
}
