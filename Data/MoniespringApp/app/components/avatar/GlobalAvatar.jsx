// import React from "react";
// import {
//   Image,
//   Pressable,
//   StyleSheet,
//   View,
//   ActivityIndicator,
// } from "react-native";
// import EditIc from "../icons/EditIc";
// import ThemedCard from "../themedui/ThemedCard";
// import { useUser } from "../../context/user/usercontext/UserContext";
// import { Colors } from "../../constants/Colors";

// const GlobalAvatar = ({
//   width = 30,
//   height = 30,
//   noOnPress = false,
//   onPress,
//   style,
//   edit = false,
//   imageSource,
//   loading = false,
// }) => {
//   const { avatar } = useUser();
//   const finalSource = imageSource || avatar;

//   const avatarImage = (
//     <View style={[styles.avatarContainer, { width, height }]}>
//       <Image
//         source={finalSource}
//         style={[
//           styles.avatar,
//           { width, height, borderRadius: width / 2 },
//           style,
//         ]}
//       />
//       {edit && (
//         <ThemedCard style={styles.editIcon}>
//           <EditIc size={10} />
//         </ThemedCard>
//       )}
//       {loading && (
//         <View style={[styles.loadingOverlay, { borderRadius: width / 2 }]}>
//           <ActivityIndicator size="small" color={Colors.primary} />
//         </View>
//       )}
//     </View>
//   );

//   if (noOnPress) return avatarImage;

//   return (
//     <Pressable onPress={onPress} activeOpacity={1}>
//       {avatarImage}
//     </Pressable>
//   );
// };

// const styles = StyleSheet.create({
//   avatarContainer: {
//     position: "relative",
//     justifyContent: "center",
//     alignItems: "center",
//     overflow: "hidden",
//   },

//   editIcon: {
//     position: "absolute",
//     bottom: 0,
//     right: 0,
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: Colors.primary,
//     padding: 4,
//     zIndex: 10,
//   },
//   loadingOverlay: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "rgba(255,255,255,0.33)",
//     zIndex: 2,
//   },
// });

// export default GlobalAvatar;
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  ActivityIndicator,
} from "react-native";
import EditIc from "../icons/EditIc";
import ThemedCard from "../themedui/ThemedCard";
import { useUser } from "../../context/user/usercontext/UserContext";
import { Colors } from "../../constants/Colors";

// GlobalAvatar: tolerant, centralized fallback and accepts both `source` and `imageSource` props
const GlobalAvatar = ({
  width = 30,
  height = 30,
  noOnPress = false,
  onPress,
  style,
  edit = false,
  // accept both names to be tolerant across the codebase
  source,
  imageSource,
  // also accept a raw uri string if callers send `uri` prop
  uri,
  loading = false,
}) => {
  const { avatar } = useUser();

  // centralized fallback — let the component decide the default image
  const fallback = require("../../../assets/images/avatard/default.png");

  // normalize context avatar (it might be a string or an object like { uri: '...' })
  const normalizedContextAvatar =
    avatar && typeof avatar === "string" ? { uri: avatar } : avatar || null;

  // prefer explicit prop `source` then `imageSource`, then `uri`, then context avatar, then fallback
  const explicitProp = source || imageSource || null;
  const explicitUri = uri ? { uri } : null;

  const finalSource =
    explicitProp || normalizedContextAvatar || explicitUri || fallback;

  const avatarImage = (
    <View style={[styles.avatarContainer, { width, height }]}>
      <Image
        source={finalSource}
        style={[
          styles.avatar,
          { width, height, borderRadius: Math.min(width, height) / 2 },
          style,
        ]}
      />

      {edit && (
        <ThemedCard style={styles.editIcon}>
          <EditIc size={10} />
        </ThemedCard>
      )}

      {loading && (
        <View
          style={[
            styles.loadingOverlay,
            { borderRadius: Math.min(width, height) / 2 },
          ]}
        >
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      )}
    </View>
  );

  if (noOnPress) return avatarImage;

  return (
    <Pressable
      onPress={onPress}
      activeOpacity={1}
      accessibilityRole={onPress ? "button" : "image"}
    >
      {avatarImage}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  avatarContainer: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  editIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: 4,
    zIndex: 10,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.33)",
    zIndex: 2,
  },
});

export default GlobalAvatar;
