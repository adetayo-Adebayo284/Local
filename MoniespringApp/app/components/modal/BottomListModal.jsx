import React, {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  StyleSheet,
  Animated,
  FlatList,
  Image,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Easing } from "react-native-reanimated";
import { spacing } from "../../utils/responsive/Spacing";
import FontSizes from "../../constants/FontSize";
import ThemedText from "../themedui/ThemedText";
import { useThemeColors } from "../../context/useThemeColors";

const closeIcon = require("../../../assets/images/iconlist/input_clear.png");

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const BottomListModal = forwardRef(
  (
    {
      data = [],
      onSelect,
      title = "",
      maxHeight = "70%",
      showFlag = true,
      allowBackdrop = true,
      allowBackGesture = true,
      customRender,
      onClosePress,
    },
    ref
  ) => {
    const [renderContent, setRenderContent] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const insets = useSafeAreaInsets();
    const theme = useThemeColors();
    const isDark = theme.mode === "dark";

    useImperativeHandle(ref, () => ({
      show: () => {
        setRenderContent(true);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 250,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.spring(slideAnim, {
            toValue: 0,
            damping: 22,
            stiffness: 170,
            mass: 1,
            useNativeDriver: true,
          }),
        ]).start();
      },
      hide: handleClose,
    }));

    const handleClose = () => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 350,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setRenderContent(false);
      });
    };

    if (!renderContent) return null;

    return (
      <Modal
        visible={renderContent}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={allowBackGesture ? handleClose : () => {}}
      >
        {allowBackdrop ? (
          <TouchableWithoutFeedback onPress={handleClose}>
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
          </TouchableWithoutFeedback>
        ) : (
          <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
        )}

        <Animated.View
          style={[
            styles.modal,
            {
              maxHeight,
              transform: [{ translateY: slideAnim }],
              opacity: slideAnim.interpolate({
                inputRange: [0, SCREEN_HEIGHT],
                outputRange: [1, 0],
                extrapolate: "clamp",
              }),
              paddingBottom: insets.bottom + 10,
              backgroundColor: isDark ? theme.bgSecondary : theme.bgSecondary,
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerCenter}>
              <ThemedText style={styles.headerTitle}>{title}</ThemedText>
            </View>

            <Pressable
              onPress={() => {
                handleClose();
                onClosePress && onClosePress();
              }}
              style={styles.closeButton}
              android_ripple={{
                color: theme.ripple,
                borderless: false,
                radius: 300,
              }}
            >
              <Image source={closeIcon} style={styles.closeIcon} />
            </Pressable>
          </View>

          {customRender ? (
            customRender({ handleClose })
          ) : (
            <FlatList
              data={data}
              initialNumToRender={10}
              keyExtractor={(item, index) => item?.name + "_" + index}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.item}
                  onPress={() => {
                    handleClose();
                    requestAnimationFrame(() => {
                      onSelect?.(item);
                    });
                  }}
                  android_ripple={{
                    color: theme.ripple,
                    borderless: false,
                    radius: 300,
                  }}
                >
                  {showFlag && <Image source={item.flag} style={styles.flag} />}
                  <ThemedText style={styles.countryName}>
                    {item.name}
                  </ThemedText>
                </Pressable>
              )}
            />
          )}
        </Animated.View>
      </Modal>
    );
  }
);

export default BottomListModal;

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modal: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    maxHeight: "70%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: spacing.pV16,
    paddingBottom: spacing.pV10,
    position: "relative",
  },
  headerCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: FontSizes.sm,
    fontWeight: "600",
  },
  closeButton: {
    position: "absolute",
    right: spacing.pH18,
    top: spacing.pV10,
    padding: spacing.pH4,
  },
  closeIcon: {
    width: spacing.pH18,
    height: spacing.pH18,
    resizeMode: "contain",
    tintColor: Colors.gray,
  },
  listContent: {
    paddingVertical: spacing.pV10,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.pH20,
    paddingVertical: spacing.pV14,
  },
  flag: {
    width: spacing.pH24,
    height: spacing.pH24,
    borderRadius: spacing.pH24 / 2,
    marginRight: spacing.pH14,
  },
  countryName: {
    flex: 1,
    fontSize: FontSizes.sm,
  },
});
