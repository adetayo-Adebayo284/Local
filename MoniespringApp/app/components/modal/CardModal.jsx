import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Modal,
  Animated,
  TouchableWithoutFeedback,
  TouchableOpacity,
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

const { width, height } = Dimensions.get("window");

const CardModal = ({
  visible,
  onCancel,
  onConfirm,
  title = "",
  description = "",
  cancelText = "",
  confirmText = "",
  allowBackdropDismiss = true,
  allowBackGestureDismiss = true,
  showCloseIcon = false,
  singleBtn = false,
  singleBtnType = "filled",
  btnStyle = "vertical",
  singleBtnWidth = null,
}) => {
  const [renderContent, setRenderContent] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const theme = useThemeColors();
  const [localConfirmText, setLocalConfirmText] = useState(confirmText);

  useEffect(() => {
    setLocalConfirmText(confirmText);
  }, [confirmText]);

  useEffect(() => {
    if (visible) {
      setRenderContent(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }).start(() => setRenderContent(false));
    }
  }, [visible]);

  return (
    <Modal
      visible={visible || renderContent}
      transparent
      animationType="none"
      onRequestClose={() => {
        if (allowBackGestureDismiss) {
          onCancel?.();
        }
      }}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback
        onPress={allowBackdropDismiss ? onCancel : null}
      >
        <View style={styles.fullScreenOverlay}>
          <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />

          {renderContent && (
            <TouchableWithoutFeedback onPress={() => {}}>
              <Animated.View
                style={[
                  styles.modal,
                  GlobalStyles.boxShadow,
                  { opacity: fadeAnim, backgroundColor: theme.bgSecondary },
                ]}
              >
                {showCloseIcon && (
                  <TouchableOpacity
                    onPress={onCancel}
                    style={styles.closeIconWrapper}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={require("../../../assets/images/iconlist/close_ic_large.png")}
                      style={styles.closeIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}

                {/*  Render title only if provided */}
                {title ? (
                  <>
                    <ThemedText style={styles.title}>{title}</ThemedText>
                    <Spacer height={10} />
                  </>
                ) : null}

                {/*  Render description only if provided */}
                {description ? (
                  <>
                    <ThemedText style={styles.message}>
                      {description}
                    </ThemedText>
                    <Spacer height={20} />
                  </>
                ) : null}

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
                      title={confirmText || cancelText || "OK"}
                      style={{
                        alignSelf: "center",
                        width: singleBtnWidth || "100%",
                      }}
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
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modal: {
    width: width * 0.8,
    borderRadius: 20,
    padding: 30,
    minHeight: 20,
    alignItems: "center",
    zIndex: 10,
  },
  title: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Medium",
  },
  message: {
    fontSize: FontSizes.xs,
    textAlign: "center",
    fontFamily: "Poppins-Regular",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  buttonColumn: {
    flexDirection: "column",
    gap: 15,
    width: "100%",
  },

  closeIconWrapper: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 5,
    zIndex: 15,
  },
  closeIcon: {
    width: 20,
    height: 20,
  },
});

export default CardModal;
