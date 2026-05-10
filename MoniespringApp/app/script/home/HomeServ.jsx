import { Pressable, StyleSheet, View } from "react-native";
import React, { memo } from "react";
import { Image } from "expo-image";
import ThemedText from "../../components/themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import { useThemeColors } from "../../context/useThemeColors";

const placeholder = require("../../../assets/images/iconlist/placeholder.png");

const HomeServiceItem = ({ item, navigation, tintColor }) => {
  const imageSource =
    item?.iconUrl && item.iconUrl.startsWith("http")
      ? item.iconUrl
      : placeholder;

  const handlePress = () => {
    if (item.screen) {
      navigation.navigate(item.screen, {
        title: item.label,
      });
    }
  };

const theme = useThemeColors ()

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.HomeServiceItem]}
      android_ripple={{
        color: theme.ripple,
        borderless: false,
        radius: 300,
      }}
    >
      {({ pressed }) => (
        <>
          <View
            style={[
              styles.iconWrapper,
              {
                backgroundColor:
                  theme.mode === "light"
                    ? pressed
                      ? theme.tint2
                      : theme.tint
                    : theme.bgPrimary,
              },
            ]}
          >
            <Image
              source={imageSource}
              placeholder={placeholder}
              contentFit="contain"
              style={[
                styles.serviceImage,
                tintColor ? { tintColor: tintColor } : null,
              ]}
              transition={300}
              cachePolicy="disk"
            />
          </View>

          <ThemedText style={styles.serviceText}>{item.label}</ThemedText>
        </>
      )}
    </Pressable>
  );
};

const areEqual = (prevProps, nextProps) => {
  return (
    prevProps.item.iconUrl === nextProps.item.iconUrl &&
    prevProps.item.label === nextProps.item.label &&
    prevProps.theme.text === nextProps.theme.text
  );
};

export default memo(HomeServiceItem, areEqual);

const styles = StyleSheet.create({
  HomeServiceItem: {
    width: "25%",
    padding: 5,
    marginVertical: 2,
    alignItems: "center",
  },

  iconWrapper: {
    padding: 10,
    borderRadius: "50%",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  serviceImage: {
    width: 24,
    height: 24,
  },

  serviceText: {
    fontSize: FontSizes.xxs,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
    marginTop: 5,
  },
});
