import React, {
  useEffect,
  useImperativeHandle,
  forwardRef,
  useRef,
  useState,
} from "react";
import {
  View,
  Modal,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
  Dimensions,
  Image,
} from "react-native";
import {
  setShowSessionModal,
  setHideSessionModal,
} from "./context/SessionModalController";
import { useThemeColors } from "../../context/useThemeColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../../utils/responsive/Spacing";
import useBackHandler from "../../hooks/useBackHandler";
import Spacer from "../../components/themedui/Spacer";
import ThemedCard from "../../components/themedui/ThemedCard";
import ThemedText from "../../components/themedui/ThemedText";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import FontSizes from "../../constants/FontSize";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

const SessionLogoutModal = forwardRef((props, ref) => {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();

  const [visible, setVisible] = useState(false);
  const [modalData, setModalData] = useState({});
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Expose show/hide via ref
  useImperativeHandle(ref, () => ({
    show: openModal,
    hide: closeModal,
  }));

  // Register global show/hide functions
  useEffect(() => {
    setShowSessionModal(openModal);
    setHideSessionModal(closeModal);
    return () => {
      setShowSessionModal(null);
      setHideSessionModal(null);
    };
  }, []);

  // Dismiss on back press if visible
  useBackHandler([
    {
      condition: () => visible,
      handler: () => {
        closeModal();
        return true;
      },
    },
  ]);

  // --- Handlers ---
  const openModal = (data = {}) => {
    if (!data || typeof data !== "object") return;
    setModalData(data);
    setVisible(true);
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  const handleAction = () => {
    closeModal();
    setTimeout(() => {
      if (modalData.onPress) modalData.onPress();
    }, 5);
  };

  // --- Defaults ---

  const {
    title = "New login detected",
    deviceLabel = "",
    timestamp = "",
    actionText = "Continue",
  } = modalData;

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeModal}
      presentationStyle="overFullScreen"
    >
      <TouchableWithoutFeedback onPress={closeModal}>
        <Animated.View
          style={[
            styles.backdrop,
            { opacity: fadeAnim, backgroundColor: theme.bgSecondary },
          ]}
        />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          styles.modal,
          {
            opacity: fadeAnim,
            backgroundColor: theme.bgSecondary,
            paddingBottom: insets.bottom + 10,
          },
        ]}
      >
        <ThemedCard style={styles.sslsCont}>
          <View style={styles.sslsContent}>
            <View style={styles.sslsIconwr}>
              <Image
                source={require("../../../assets/images/iconlist/notepri.png")}
                style={{ width: 64, height: 64, resizeMode: "contain" }}
              />
            </View>

            <ThemedText style={styles.sslsITitle}>{title}</ThemedText>
            <Spacer height={18} />

            <ThemedText style={styles.sslsIContent}>
              We noticed a new sign-in to your account from{" "}
              <ThemedText
                style={{
                  color: theme.constColor || theme.primary,
                  fontFamily: "Poppins-Medium",
                }}
              >
                {deviceLabel || "Unknown device"}
              </ThemedText>{" "}
              on{" "}
              <ThemedText style={{ fontStyle: "italic" }}>
                {timestamp || "Unknown time"}
              </ThemedText>
              . If this wasn’t you, please secure your account immediately.
            </ThemedText>
          </View>
        </ThemedCard>

        <View
          style={{
            width: SCREEN_WIDTH,
            position: "absolute",
            bottom: 0,
            left: 0,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          <ThemedBtn
            title={actionText}
            paddingVertical={14}
            onPress={handleAction}
            width={"90%"}
          />
        </View>
      </Animated.View>
    </Modal>
  );
});

export default SessionLogoutModal;

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modal: {
    position: "absolute",
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: spacing.pV18,
  },
  sslsCont: {
    width: SCREEN_WIDTH * 0.9,
    borderRadius: 16,
    paddingHorizontal: spacing.pH8,
    paddingVertical: spacing.pV24,
    minHeight: 300,
    flex: 0,
    justifyContent: "space-between",
  },
  sslsContent: {
    justifyContent: "flex-start",
    alignItems: "center",
  },
  sslsIconwr: {
    width: 110,
    height: 110,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  sslsITitle: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
    textAlign: "center",
  },
  sslsIContent: {
    fontSize: FontSizes.md,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 8,
  },
});
