import React, { useEffect, useState } from "react";
import { View, Dimensions } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import CustomBottomSheet from "../../../customBottmSheet/CustomBottomSheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PaymentSummary from "./PaymentSummary";
const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function PaymentSummarySheet() {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const {
    type,
    dbg = false,
    dbgPan = false,
    dbgOut = true,
    sheetHeight,
  } = route.params || {};

  // start closed so we get the native slide-in
  const [open, setOpen] = useState(false);

  const baseHeight = sheetHeight ?? Math.round(SCREEN_HEIGHT * 0.6);
  const effectiveSheetHeight = Math.round(baseHeight + (insets.bottom || 0));

  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <CustomBottomSheet
        visible={open}
        sheetHeight={effectiveSheetHeight}
        dbg={dbg}
        dbgPan={dbgPan}
        dbgOut={dbgOut}
        onClose={(goBack = false) => {
          setOpen(false);
          if (goBack) {
            setTimeout(() => {
              if (navigation.canGoBack()) navigation.goBack();
            }, 50);
          }
        }}
        customRender={() => (
          <PaymentSummary
            navigation={navigation}
            route={{ params: { type, ...(route.params || {}) } }}
          />
        )}
      />
    </View>
  );
}
