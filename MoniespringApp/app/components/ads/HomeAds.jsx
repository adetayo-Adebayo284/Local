import React, { useEffect, useState, memo } from "react";
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";

import NetInfo from "@react-native-community/netinfo";
import Swiper from "react-native-swiper";
import GlobalAdsJson from "../../../assets/data/GlobalAds.json";

const HomeAds = () => {
  const screenWidth = useWindowDimensions().width;
  const imageHeight = screenWidth / 4.5;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [shouldShowAds, setShouldShowAds] = useState(false);
  const [ads, setAds] = useState([]);
  const [loadingStates, setLoadingStates] = useState({});

  useEffect(() => {
    NetInfo.fetch().then((state) => {
      if (state.isConnected && ads.length === 0) {
        setShouldShowAds(true);
        setAds(GlobalAdsJson.firstSwiperImages);
      }
    });
  }, []);

  if (!shouldShowAds) return null;

  const handlePress = (screen) => {
    console.log("Tapped:", screen);
  };

  return (
    <View style={styles.homeadsContainer}>
      <View style={[styles.scontainer, { height: imageHeight }]}>
        <Swiper
          autoplay
          autoplayTimeout={4}
          showsPagination
          paginationStyle={{ bottom: 8 }}
          dotStyle={styles.dot}
          activeDotStyle={styles.activeDot}
          loop
          removeClippedSubviews={false}
        >
          {ads.map((item, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.9}
              onPress={() => handlePress(item.screen)}
              style={styles.indexSwiperSlide}
            >
              <Image
                source={{ uri: item.src }}
                style={[styles.adImage, { height: imageHeight }]}
                resizeMode="cover"
                onLoadStart={() =>
                  setLoadingStates((prev) => ({ ...prev, [index]: true }))
                }
                onLoadEnd={() =>
                  setLoadingStates((prev) => ({ ...prev, [index]: false }))
                }
              />
              {loadingStates[index] && (
                <View style={[styles.loader, { height: imageHeight }]}>
                  <ActivityIndicator size="small" color="#888" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </Swiper>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  homeadsContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    width: "100%",
  },
  scontainer: {
    width: "100%",
    maxWidth: 1280,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    overflow: "hidden",
    position: "relative",
  },
  indexSwiperSlide: {
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  adImage: {
    width: "100%",
    borderRadius: 12,
  },
  dot: {
    backgroundColor: "#9e98b3",
    width: 6,
    height: 6,
    borderRadius: 4,
    margin: 3,
  },
  activeDot: {
    backgroundColor: "hsl(202, 75%, 60%)",
    width: 6,
    height: 6,
    borderRadius: 4,
    margin: 3,
  },
  loader: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.4)",
    top: 0,
    left: 0,
    right: 0,
  },
});

export default HomeAds;
