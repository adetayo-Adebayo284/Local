import React from "react";
import { Keyboard, Pressable, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Colors } from "../constants/Colors";
import {
  LeftAr,
  HistoryIc,
  HeaderBackIc,
} from "../components/icons/globalicons/Globalicons";

export default function BackWithKeyboardDismiss({ size = 24, style, color }) {
  const navigation = useNavigation();

  const handleBackPress = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      navigation.goBack();
    }, 100);
  };

  return (
    <Pressable
      onPress={handleBackPress}
      style={[{ marginLeft: 8, padding: 6 }, style]}
      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
    >
      <HeaderBackIc size={size} color={color} />
    </Pressable>
  );
}

export function HistoryTapIcon({ size = 22, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ marginRight: 20 }}
      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
    >
      <HistoryIc size={size} />
    </Pressable>
  );
}

export function HeaderTextButton({ label = "Done", onPress, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={[{ marginRight: 20 }, style]}
      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
    >
      <Text
        style={{
          fontSize: 14,
          fontFamily: "Poppins-Regular",
          color: Colors.black,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
