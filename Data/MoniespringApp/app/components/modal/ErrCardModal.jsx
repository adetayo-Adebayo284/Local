import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Modal,
  Animated,
  TouchableWithoutFeedback,
  Platform,
  StatusBar,
  Image,
} from "react-native";

import { GlobalStyles } from "../../constants/Colors";
import { useThemeColors } from "../../context/useThemeColors";
import Spacer from "../themedui/Spacer";
import ThemedText from "../themedui/ThemedText";
import ThemedBtn from "../themedui/ThemedBtn";
import FontSizes from "../../constants/FontSize";
import LottieView from "lottie-react-native";

const { width, height } = Dimensions.get("window");

const ErrCardModal = ({
  visible,
  onCancel,
  onConfirm,
  title = "",
  description = "",
  hideTitle = false,
  hideDescription = false,
  cancelText = "",
  confirmText = "",
  allowBackdropDismiss = true,
  allowBackGestureDismiss = true,
  singleBtn = false,
  singleBtnType = "filled",
  hideButtons = false,
  isSuccess = false,
  showImage = true,
  image,
  isExitPrompt = false,
  onModalHide,
  lottieSize = { width: 80, height: 80 },
  btnStyle = "vertical",
}) => {
  const [renderContent, setRenderContent] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const theme = useThemeColors();

  useEffect(() => {
    let autoCloseTimer;

    if (visible) {
      setRenderContent(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();

      if (isSuccess) {
        autoCloseTimer = setTimeout(() => {
          onConfirm?.();
        }, 2000);
      }
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start(() => {
        setRenderContent(false);
        onModalHide?.();
      });
    }

    return () => {
      if (autoCloseTimer) clearTimeout(autoCloseTimer);
    };
  }, [visible, isSuccess]);

  const renderDescription = () => {
    if (Array.isArray(description?.parts)) {
      return (
        <ThemedText style={styles.message}>
          {description.parts.map((part, idx) =>
            typeof part === "string" ? (
              <ThemedText key={idx} style={styles.message}>
                {part}
              </ThemedText>
            ) : (
              <ThemedText
                key={idx}
                style={[
                  styles.message,
                  part.bold && { fontFamily: "Poppins-Bold" },
                ]}
              >
                {part.text}
              </ThemedText>
            )
          )}
        </ThemedText>
      );
    }

    return <ThemedText style={styles.message}>{description}</ThemedText>;
  };

  return (
    <Modal
      visible={visible || renderContent}
      transparent
      animationType="none"
      onRequestClose={() => {
        if (allowBackGestureDismiss && !isExitPrompt) {
          onCancel?.();
        }
      }}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback
        onPress={allowBackdropDismiss ? onCancel : undefined}
      >
        <View style={styles.fullScreenOverlay}>
          <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />

          {renderContent && (
            <TouchableWithoutFeedback>
              <Animated.View
                style={[
                  styles.modal,
                  GlobalStyles.boxShadow,
                  { opacity: fadeAnim, backgroundColor: theme.bgSecondary },
                ]}
              >
                {image && showImage && (
                  <View style={styles.imageWrapper}>
                    {Image.resolveAssetSource(image)?.uri ? (
                      <Image
                        source={image}
                        style={styles.image}
                        resizeMode="contain"
                      />
                    ) : (
                      <LottieView
                        source={image}
                        autoPlay
                        loop={false}
                        style={[styles.lottie, lottieSize]}
                        resizeMode="cover"
                      />
                    )}
                  </View>
                )}

                {!hideTitle && !!title && (
                  <>
                    <ThemedText style={styles.title}>{title}</ThemedText>
                    <Spacer height={3} />
                  </>
                )}

                {!hideDescription && !!description && renderDescription()}

                <Spacer height={3} />

                <Spacer height={10} />

                {!hideButtons && (
                  <View
                    style={[
                      styles.buttonRow,
                      btnStyle === "stacked" && styles.buttonColumn,
                    ]}
                  >
                    {singleBtn ? (
                      <ThemedBtn
                        type={singleBtnType}
                        onPress={onConfirm || onCancel}
                        title={confirmText || cancelText}
                        style={[
                          btnStyle === "stacked"
                            ? { width: "100%" }
                            : { flex: 1 },
                        ]}
                        activeOpacity={0.8}
                      />
                    ) : btnStyle === "stacked" ? (
                      <>
                        <ThemedBtn
                          type="filled"
                          onPress={onConfirm}
                          title={confirmText}
                          style={{ width: "100%" }}
                          activeOpacity={0.8}
                        />
                        <ThemedBtn
                          type="outline"
                          onPress={onCancel}
                          title={cancelText}
                          style={{ width: "100%" }}
                          activeOpacity={0.8}
                        />
                      </>
                    ) : (
                      <>
                        <ThemedBtn
                          type="outline"
                          onPress={onCancel}
                          title={cancelText}
                          style={{ flex: 1 }}
                          activeOpacity={0.8}
                        />
                        <ThemedBtn
                          type="filled"
                          onPress={onConfirm}
                          title={confirmText}
                          style={{ flex: 1 }}
                          activeOpacity={0.8}
                        />
                      </>
                    )}
                  </View>
                )}
              </Animated.View>
            </TouchableWithoutFeedback>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fullScreenOverlay: {
    flex: 1,
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  modal: {
    width: width * 0.8,
    borderRadius: 20,
    padding: 15,
    alignItems: "center",
    zIndex: 10,
  },
  title: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Bold",
  },
  message: {
    fontSize: FontSizes.sm,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  buttonColumn: {
    flexDirection: "column",
    gap: 10,
    width: "100%",
  },

  imageWrapper: {
    width: 60,
    height: 60,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 40,
    height: 40,
  },
  lottie: {
    width: 80,
    height: 80,
  },
});

export default ErrCardModal;
