
import React, { useEffect, useState } from "react";
import { View, Dimensions } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import CustomBottomSheet from "../../customBottmSheet/CustomBottomSheet";
import { ModalActions } from "../../customBottmSheet/utils/ModalActions";
import PaymentPin from "./PaymentPin";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function PaymentPinSheet() {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const {
    actionId,
    contentProps = {},
    sheetHeight: sheetHeightParam,
    delayMs = 150,
  } = route.params || {};
  const [open, setOpen] = useState(false);

  const baseHeight = sheetHeightParam ?? Math.round(SCREEN_HEIGHT * 0.48);
  const effectiveSheetHeight = Math.round(baseHeight + (insets.bottom || 0));

  useEffect(() => {
    if (!actionId) {
      if (navigation.canGoBack()) navigation.goBack();
      return;
    }

    ModalActions[actionId] = ModalActions[actionId] || {};

    ModalActions[actionId].closeSheet = () =>
      new Promise((resolve) => {
        setOpen(false);
        setTimeout(resolve, 50);
      });

    ModalActions[actionId].closeAndGoBack = () =>
      new Promise((resolve) => {
        setOpen(false);
        setTimeout(() => {
          if (navigation.canGoBack()) navigation.goBack();
          resolve();
        }, 50);
      });

    const t = setTimeout(() => setOpen(true), delayMs);

    return () => {
      clearTimeout(t);
      if (actionId && ModalActions[actionId]) {
        delete ModalActions[actionId].closeSheet;
        delete ModalActions[actionId].closeAndGoBack;
      }
    };
  }, [actionId, navigation, delayMs]);

  const handleComplete = async (pin) => {
    const entry = ModalActions[actionId] || {};
    const handler = entry.onConfirm ?? entry.onComplete;

    if (ModalActions[actionId]?.closeAndGoBack) {
      try {
        await ModalActions[actionId].closeAndGoBack();
      } catch (err) {
        setOpen(false);
        setTimeout(() => {
          if (navigation.canGoBack()) navigation.goBack();
        }, 50);
      }
    } else {
      setOpen(false);
      setTimeout(() => {
        if (navigation.canGoBack()) navigation.goBack();
      }, 50);
    }

    if (typeof handler === "function") {
      try {
        Promise.resolve(handler(pin)).catch((err) => {
          console.warn("PaymentPinSheet: handler async error:", err);
        });
      } catch (err) {
        console.warn("PaymentPinSheet: handler threw synchronously:", err);
      }
    }

    return true;
  };

  const requestCloseSheet = async (goBack = false) => {
    try {
      const entry = ModalActions[actionId] || {};
      if (typeof entry.closeSheet === "function") {
        // prefer the provided closeSheet helper
        await entry.closeSheet();
        if (goBack && navigation.canGoBack()) {
          navigation.goBack();
        }
        return;
      }
      // fallback: locally close and optionally navigate back
      setOpen(false);
      setTimeout(() => {
        if (goBack && navigation.canGoBack()) navigation.goBack();
      }, 50);
    } catch (err) {
      // final fallback if something goes wrong
      setOpen(false);
      setTimeout(() => {
        if (goBack && navigation.canGoBack()) navigation.goBack();
      }, 50);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <CustomBottomSheet
        visible={open}
        sheetHeight={effectiveSheetHeight}
        dbg={false}
        dbgPan={false}
        dbgOut={true}
        onClose={(goBack = false) => {
          if (actionId && ModalActions[actionId]) {
            delete ModalActions[actionId].closeSheet;
            delete ModalActions[actionId].closeAndGoBack;
          }
          setOpen(false);
          if (goBack) {
            setTimeout(() => {
              if (navigation.canGoBack()) navigation.goBack();
            }, 50);
          }
        }}
        customRender={() => (
          <PaymentPin
            onComplete={handleComplete}
            pinLength={contentProps.pinLength ?? 4}
            onRequestClose={() => requestCloseSheet(true)}
          />
        )}
      />
    </View>
  );
}
