import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Dimensions,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Swiper from "react-native-swiper";

const tabList = ["Hot Offers", "1 Month", "2 Months", "3 Months", "4 Months"];

const { width: screenWidth } = Dimensions.get("window");
const CARD_MARGIN = 6;
const numColumns = screenWidth < 350 ? 2 : 3.5;
const CARD_WIDTH = (screenWidth - CARD_MARGIN * (numColumns + 1)) / numColumns;

const tabDataMap = {
  "Hot Offers": [
    {
      day: "1 Day",
      volume: "3",
      size: "Gb",
      price: "₦ 300",
      cashback: "₦4 Cashback",
      app: "Facebook",
    },
    {
      day: "2 Days",
      volume: "5",
      size: "Gb",
      price: "₦ 500",
      cashback: "₦5 Cashback",
      app: "WhatsApp",
    },
    {
      day: "2 Days",
      volume: "5",
      size: "Gb",
      price: "₦ 500",
      cashback: "₦5 Cashback",
      app: "WhatsApp",
    },
    {
      day: "2 Days",
      volume: "5",
      size: "Gb",
      price: "₦ 500",
      cashback: "₦5 Cashback",
      app: "WhatsApp",
    },
  ],
  "1 Month": [
    {
      day: "30 Days",
      volume: "10",
      size: "Gb",
      price: "₦ 2500",
      cashback: "₦10 Cashback",
      app: "YouTube",
    },
  ],
  "2 Months": [
    {
      day: "60 Days",
      volume: "15",
      size: "Gb",
      price: "₦ 4000",
      cashback: "₦15 Cashback",
      app: "Instagram",
    },
  ],
  "3 Months": [
    {
      day: "90 Days",
      volume: "25",
      size: "Gb",
      price: "₦ 6000",
      cashback: "₦20 Cashback",
      app: "Netflix",
    },
  ],
  "4 Months": [
    {
      day: "120 Days",
      volume: "30",
      size: "Gb",
      price: "₦ 7500",
      cashback: "₦25 Cashback",
      app: "Zoom",
    },
  ],
};

const DataBundles = () => {
  const swiperRef = useRef(null);
  const [activeTab, setActiveTab] = useState(0);
  const [slideHeights, setSlideHeights] = useState({});
  const [slideHeight, setSlideHeight] = useState(200);
  const animatedHeight = useRef(new Animated.Value(200)).current;

  const handleTabPress = (index) => {
    setActiveTab(index);
    swiperRef.current?.scrollBy(index - activeTab);
  };

  const handleHeightMeasure = (index, height) => {
    setSlideHeights((prev) => {
      const updated = { ...prev, [index]: height };
      return updated;
    });

    if (index === activeTab) {
      setSlideHeight(height);
    }
  };

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: slideHeight || 200,
      duration: 300,
      useNativeDriver: false, // height cannot use native driver
    }).start();
  }, [slideHeight]);

  return (
    <View style={{ backgroundColor: "#f4f4f4" }}>
      <View style={styles.container}>
        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabs}
        >
          {tabList.map((tab, index) => (
            <Pressable
              key={index}
              onPress={() => handleTabPress(index)}
              style={[styles.tab, activeTab === index && styles.activeTab]}
            >
              <Text
                style={
                  activeTab === index ? styles.activeTabText : styles.tabText
                }
              >
                {tab}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Swiper container with auto height */}
        <Animated.View style={{ height: animatedHeight }}>
          <Swiper
            ref={swiperRef}
            loop={false}
            showsPagination={false}
            scrollEnabled={false} // prevent nested swipe scrolling
            onIndexChanged={(index) => {
              setActiveTab(index);
              if (slideHeights[index]) {
                setSlideHeight(slideHeights[index]);
              }
            }}
          >
            {tabList.map((tab, i) => {
              const tabItems = tabDataMap[tab] || [];

              return (
                <View key={i} style={styles.slide}>
                  <View
                    onLayout={(event) => {
                      const { height } = event.nativeEvent.layout;
                      handleHeightMeasure(i, height);
                    }}
                  >
                    <View style={styles.cardContainer}>
                      {tabItems.length > 0 ? (
                        tabItems.map((item, index) => (
                          <View style={styles.card} key={index}>
                            <View style={styles.cardContent}>
                              <Text style={styles.cardDay}>{item.day}</Text>
                              <View style={styles.volumeWrap}>
                                <Text style={styles.volume}>{item.volume}</Text>
                                <Text style={styles.size}>{item.size}</Text>
                              </View>
                              <Text style={styles.amount}>{item.price}</Text>
                              <Text style={styles.cashback}>{item.cashback}</Text>
                            </View>
                            <View style={styles.cardBottom}>
                              <Text>{item.app}</Text>
                              <Ionicons
                                name="information-circle-outline"
                                size={12}
                              />
                            </View>
                          </View>
                        ))
                      ) : (
                        <Text style={{ textAlign: "center", marginTop: 20, color: "#777" }}>
                          No data available.
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </Swiper>
        </Animated.View>

        {/* Keep end text below the swiper */}
        <Text style={styles.endText}>- End -</Text>
      </View>
    </View>
  );
};


export { DataBundles };

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingBottom: 10,
    flex: 1,
  },
  tabs: {
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  tab: {
    marginRight: 16,
    paddingBottom: 6,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#3db2ff",
  },
  tabText: {
    fontSize: 14,
    color: "#333",
  },
  activeTabText: {
    fontSize: 14,
    color: "#3db2ff",
    fontWeight: "bold",
  },
  slide: {
    padding: 10,
  },
  cardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#f4f4f4",
    borderRadius: 10,
    width: CARD_WIDTH,
    height: 135,
    padding: 10,
    marginBottom: 12,
    marginHorizontal: CARD_MARGIN / 2,
    justifyContent: "space-between",
  },
  cardContent: {
    alignItems: "center",
  },
  cardDay: {
    fontSize: 14,
    color: "#333",
    fontWeight: "400",
  },
  volumeWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 8,
  },
  volume: {
    fontSize: 18,
    fontWeight: "500",
  },
  size: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
    marginLeft: 2,
  },
  amount: {
    fontSize: 12,
    fontWeight: "400",
    marginTop: 4,
  },
  cashback: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 6,
    color: "#333",
  },
  cardBottom: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgb(170, 208, 232)",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  endText: {
    textAlign: "center",
    color: "#777",
    marginTop: 20,
  },
});
