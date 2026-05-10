import React from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import EditIc from "../icons/EditIc";
import ThemedCard from "../themedui/ThemedCard";
import { useUser } from "../../context/UserContext";
import { Colors } from "../../constants/Colors";

const GlobalAvatar = ({
  width = 30,
  height = 30,
  noOnPress = false,
  onPress,
  style,
  edit = false,
}) => {
  const navigation = useNavigation();
  const { avatar } = useUser();
  const avatarImage = (
    <View style={[styles.avatarContainer, { width, height }]}>
      <Image
        source={avatar}
        style={[
          styles.avatar,
          { width, height, borderRadius: width / 2 },
          style,
        ]}
      />
      {edit && (
        <ThemedCard style={styles.editIcon}>
          <EditIc size={10} />
        </ThemedCard>
      )}
    </View>
  );

  if (noOnPress) {
    return avatarImage;
  }

  return (
    <Pressable onPress={onPress} activeOpacity={1}>
      {avatarImage}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  avatarContainer: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    marginRight: 10,
  },
  editIcon: {
    position: "absolute",
    bottom: 4,
    right: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: 4,
    zIndex: 10,
  },
});

export default GlobalAvatar;
