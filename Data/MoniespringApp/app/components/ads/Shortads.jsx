import { Image, TouchableOpacity, StyleSheet, View } from "react-native";
import React, { useState } from "react";

const Shortads = ({ onPress, imageUrl, style, fallback }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.bannerAds, style, { overflow: "hidden" }]}>
        {/* Placeholder image shown while remote image loads */}
        <Image
          source={
            fallback
              ? fallback
              : require("../../../assets/images/iconlist/shortads.png")
          }
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        {imageUrl && (
          <Image
            source={{ uri: imageUrl }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)} 
            opacity={loaded ? 1 : 0}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  bannerAds: {
    width: "100%",
    height: 50,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
});

export default Shortads;
