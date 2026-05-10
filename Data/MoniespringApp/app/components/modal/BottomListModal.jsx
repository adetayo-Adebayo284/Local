import React, {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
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
  Easing,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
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
      showCloseIcon = false,
      allowBackGesture = true,
      customRender,
      onClosePress,
      onModalHide,
      alignedItem = true,
      isExitPrompt = false,
      visible, // boolean | undefined — when provided, the modal follows this prop
    },
    ref
  ) => {
    const [renderContent, setRenderContent] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const insets = useSafeAreaInsets();
    const theme = useThemeColors();
    const isDark = theme.mode === "dark";

    const closingRef = useRef(false);

    // open animation logic
    // replace the open() implementation with this
    const open = () => {
      if (closingRef.current) closingRef.current = false;
      setRenderContent(true);
      setIsVisible(true);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        // use timing instead of spring to remove the bounce
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240, // tweak this to make it faster/slower
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    };

    const close = () => {
      if (closingRef.current || !isVisible) return;

      closingRef.current = true;

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 230,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        closingRef.current = false;
        setRenderContent(false);
        setIsVisible(false);
        onClosePress?.();
        onModalHide?.();
      });
    };

    // expose imperative API (backwards compatible)
    useImperativeHandle(ref, () => ({
      show: open,
      hide: close,
    }));

    useEffect(() => {
      if (typeof visible === "boolean") {
        if (visible) {
          open();
        } else {
          close();
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible]);

    // short-circuit (do not render modal when not visible)
    if (!isVisible) return null;

    // resolve maxHeight similar to your original code
    let resolvedMaxHeight = SCREEN_HEIGHT * 0.9;
    if (typeof maxHeight === "string" && maxHeight.endsWith("%")) {
      const percent = parseFloat(maxHeight) / 100;
      resolvedMaxHeight = SCREEN_HEIGHT * percent;
    } else if (typeof maxHeight === "number") {
      resolvedMaxHeight = Math.min(maxHeight, SCREEN_HEIGHT * 0.9);
    }

    const headerJustify = alignedItem ? "flex-start" : "center";
    const headerCenterAlign = alignedItem ? "flex-start" : "center";
    const headerCenterPaddingLeft = alignedItem
      ? { paddingLeft: spacing.pH20 }
      : {};
    const titleTextAlign = alignedItem ? "left" : "center";
    const listAlignItems = alignedItem ? "flex-start" : "center";

    return (
      <Modal
        visible={true}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={allowBackGesture && !isExitPrompt ? close : () => {}}
      >
        {allowBackdrop ? (
          <TouchableWithoutFeedback onPress={close}>
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
          </TouchableWithoutFeedback>
        ) : (
          <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
        )}

        <Animated.View
          style={[
            styles.modal,
            {
              maxHeight: resolvedMaxHeight,
              transform: [{ translateY: slideAnim }],
              opacity: slideAnim.interpolate({
                inputRange: [0, SCREEN_HEIGHT],
                outputRange: [1, 0],
                extrapolate: "clamp",
              }),
              paddingBottom: insets.bottom + 10,
              backgroundColor: isDark ? theme.bgPrimary : theme.bgSecondary,
            },
          ]}
        >
          {(title || showCloseIcon) && (
            <View style={[styles.header, { justifyContent: headerJustify }]}>
              <View
                style={[
                  styles.headerCenter,
                  { alignItems: headerCenterAlign },
                  headerCenterPaddingLeft,
                ]}
              >
                {!!title && (
                  <ThemedText
                    style={[styles.headerTitle, { textAlign: titleTextAlign }]}
                  >
                    {title}
                  </ThemedText>
                )}
              </View>

              {showCloseIcon && (
                <Pressable
                  onPress={() => {
                    close();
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
              )}
            </View>
          )}

          {renderContent && (
            <Animated.View style={{ opacity: fadeAnim }}>
              {customRender ? (
                customRender({ handleClose: close, providers: data })
              ) : (
                <FlatList
                  data={data}
                  initialNumToRender={10}
                  keyExtractor={(item, index) => item?.name + "_" + index}
                  contentContainerStyle={[
                    styles.listContent,
                    { alignItems: listAlignItems },
                  ]}
                  renderItem={({ item }) => (
                    <Pressable
                      style={styles.item}
                      onPress={() => {
                        close();
                        requestAnimationFrame(() => onSelect?.(item));
                      }}
                    >
                      {showFlag && (
                        <Image source={item.flag} style={styles.flag} />
                      )}
                      <ThemedText style={styles.countryName}>
                        {item.name}
                      </ThemedText>
                    </Pressable>
                  )}
                />
              )}
            </Animated.View>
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
    backgroundColor: "rgba(0,0,0,0.68)",
  },
  modal: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: spacing.pV16,
    paddingBottom: spacing.pV10,
    position: "relative",
  },
  headerCenter: {
    justifyContent: "center",
    flex: 1,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Medium",
  },
  closeButton: {
    position: "absolute",
    right: spacing.pH18,
    top: spacing.pV10,
    zIndex: 3,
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
    paddingHorizontal: 0,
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
    flexShrink: 1,
    fontSize: FontSizes.sm,
  },
});
