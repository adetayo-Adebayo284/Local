import React from "react";
import { View, Image, Text, Pressable } from "react-native";

export default function FlagAndCode({
  showFlag,
  flagImage,
  flagWidth,
  flagHeight,
  showDrp,
  showCountryCode,
  countryCode,
  imagePress,
  imageOnPress,
  theme,
  dividerStyle,
}) {
  if (!showFlag) return null;
  return (
    <>
      {imagePress ? (
        <Pressable
          onPress={imageOnPress}
          style={{ flexDirection: "row", alignItems: "center" }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Image
            source={flagImage}
            style={{
              width: flagWidth,
              height: flagHeight,
              marginRight: 4,
              resizeMode: "contain",
            }}
          />
          {showDrp && (
            <Image
              source={require("../../../assets/images/iconlist/input_dropdown.png")}
              style={{ width: 15, height: 15 }}
            />
          )}
        </Pressable>
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Image
            source={flagImage}
            style={{
              width: flagWidth,
              height: flagHeight,
              marginRight: 4,
              resizeMode: "contain",
            }}
          />
          {showDrp && (
            <Image
              source={require("../../../assets/images/iconlist/input_dropdown.png")}
              style={{ width: 15, height: 15 }}
            />
          )}
        </View>
      )}
      {showCountryCode && (
        <Text style={{ color: theme.text, marginLeft: 6 }}>{countryCode}</Text>
      )}
      <View
        style={[
          {
            width: 1,
            height: 18,
            backgroundColor: "#9e98b3",
            marginHorizontal: 6,
          },
          dividerStyle,
        ]}
      />
    </>
  );
}
