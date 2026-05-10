import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { ModalActions } from "./utils/ModalActions";
import { modalRegistry } from "./registry/modalRegistry";
import CustomBottomSheet from "./CustomBottomSheet";
import BottomContent from "../modal/BottomContent";
import ReferInput from "../../screens/home/homeservice/referEarn/components/ReferInput";
import FontSizes from "../../constants/FontSize";

export default function BottomSheetModalScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const {
    dbg = false,
    dbgPan = false,
    dbgOut = false,
    actionId,
    sheetType,
    sheetHeight = 200,
    sheetBtn,
    contentProps = {},
    closeDelay = 0,
    descriptionColor,
    isExitPrompt = false,
  } = route.params || {};

  const { dynamic = {} } = route.params || {};

  const [open, setOpen] = useState(false);

  // Compute effective contentProps: merge registry defaults if sheetType provided
  let effectiveContentProps = { ...contentProps };
  if (sheetType && modalRegistry[sheetType]) {
    effectiveContentProps = {
      ...modalRegistry[sheetType].contentProps, // Defaults first
      ...contentProps, // Overrides
    };
  } else if (sheetType && !modalRegistry[sheetType]) {
    console.warn(`Unknown sheetType: ${sheetType}`);
  }

  // apply dynamic placeholders
  effectiveContentProps = applyDynamicPlaceholders(
    effectiveContentProps,
    dynamic
  );

  // Require actionId (caller's responsibility)
  if (!actionId) {
    console.warn("No actionId provided—closing modal");
    navigation.goBack();
    return null;
  }

  // -----------------------
  // SANITIZE referInputProps from route.params
  // -----------------------
  const sanitize = (obj = {}) => {
    const copy = { ...obj };
    Object.keys(copy).forEach((k) => {
      if (typeof copy[k] === "function") {
        // remove any functions passed in navigation params (avoid serializability issues)
        delete copy[k];
      }
    });
    return copy;
  };

  const referConfig = sanitize(effectiveContentProps.referInputProps || {});

  // Determine whether we're in refer mode (this value can be used in render)
  const useRefer = effectiveContentProps.useReferInput === true;

  // -----------------------
  // Hooks for refer-sheet (MUST live at top-level — not inside conditional render)
  // -----------------------
  const [refLocalValue, setRefLocalValue] = useState(
    referConfig.initialValue ?? ""
  );
  const [refLocalError, setRefLocalError] = useState(
    referConfig.errorMessage ?? ""
  );
  const [refLocalLoading, setRefLocalLoading] = useState(!!referConfig.loading);

  // Expose setters & current value on ModalActions so parent can control sheet UI safely
  useEffect(() => {
    if (!useRefer) return;

    ModalActions[actionId] = ModalActions[actionId] || {};

    // Allow parent to update the sheet UI (error/loading/current value)
    ModalActions[actionId].setError = (msg) => {
      setRefLocalError(msg ?? "");
    };
    ModalActions[actionId].setLoading = (isLoading) => {
      setRefLocalLoading(!!isLoading);
    };
    ModalActions[actionId].getCurrentValue = () => refLocalValue;

    // Keep a copy of currentValue on ModalActions so other code can read it
    ModalActions[actionId].currentValue = refLocalValue;

    return () => {
      if (ModalActions[actionId]) {
        delete ModalActions[actionId].setError;
        delete ModalActions[actionId].setLoading;
        delete ModalActions[actionId].getCurrentValue;
        delete ModalActions[actionId].currentValue;
      }
    };
  }, [actionId, refLocalValue, useRefer]);



  useEffect(() => {
    setOpen(true);

    if (actionId) {
      ModalActions[actionId] = ModalActions[actionId] || {};

      // NEW: Enhanced closeSheet that can force navigation.goBack()
      ModalActions[actionId].closeSheet = (options = {}) =>
        new Promise((resolve) => {
          setOpen(false);
          setTimeout(() => {
            // If caller says "forceGoBack: true", pop the screen
            if (options.forceGoBack && navigation.canGoBack()) {
              navigation.goBack();
            }
            resolve();
          }, 50);
        });

      // Keep old closeAndGoBack for exit prompts
      ModalActions[actionId].closeAndGoBack = () =>
        new Promise((resolve) => {
          setOpen(false);
          setTimeout(() => {
            if (navigation.canGoBack()) navigation.goBack();
            resolve();
          }, 50);
        });
    }

    return () => {
      if (actionId && ModalActions[actionId]) delete ModalActions[actionId];
    };
  }, [actionId, navigation]);

  const invokeAndClose = async (key) => {
    try {
      const entry = ModalActions[actionId];

      const result = await entry?.[key]?.();
      if (result === false) {
        return;
      }
    } catch (err) {
      console.warn("Modal action error", err);
    }

    // Default behavior = close + go back
    if (actionId && ModalActions[actionId]) delete ModalActions[actionId];
    setOpen(false);
    setTimeout(() => {
      if (navigation.canGoBack()) navigation.goBack();
    }, 50);
  };

  function applyDynamicPlaceholders(obj, dynamic = {}) {
    const copy = { ...obj };
    Object.keys(copy).forEach((key) => {
      if (typeof copy[key] === "string") {
        copy[key] = copy[key].replace(/\{\{(.*?)\}\}/g, (_, name) => {
          return dynamic[name.trim()] ?? "";
        });
      }
    });
    return copy;
  }

  // -----------------------
  // Render
  // -----------------------
  return (
    <View style={{ flex: 1 }}>
      <CustomBottomSheet
        isExitPrompt={isExitPrompt}
        visible={open}
        sheetHeight={sheetHeight}
        dbg={dbg}
        dbgPan={dbgPan}
        dbgOut={dbgOut}
        onClose={(goBack = false) => {
          if (actionId && ModalActions[actionId]) delete ModalActions[actionId];

          setOpen(false);

          if (goBack) {
            setTimeout(() => {
              if (navigation.canGoBack()) navigation.goBack();
            }, 50);
          }
        }}
        customRender={() => {
          if (useRefer) {
            return (
              <ReferInput
                value={refLocalValue}
                onChangeText={(txt) => {
                  setRefLocalValue(txt);
                  setRefLocalError("");
                  ModalActions[actionId] = ModalActions[actionId] || {};
                  ModalActions[actionId].currentValue = txt;
                }}
                onPress={async () => {
                  const codeToApply =
                    ModalActions[actionId]?.currentValue ?? refLocalValue ?? "";
                  setRefLocalLoading(true);
                  try {
                    await ModalActions[actionId]?.onApply?.(codeToApply);
                  } finally {
                    setRefLocalLoading(false);
                  }
                }}
                loading={refLocalLoading}
                errorVisible={!!refLocalError}
                errorMessage={refLocalError}
                onSubmitEditing={async () => {
                  const codeToApply =
                    ModalActions[actionId]?.currentValue ?? refLocalValue ?? "";
                  setRefLocalLoading(true);
                  try {
                    await ModalActions[actionId]?.onApply?.(codeToApply);
                  } finally {
                    setRefLocalLoading(false);
                  }
                }}
                placeholder={referConfig.placeholder || "Enter Code"}
                btnTitle={referConfig.btnTitle || "Apply Code"}
              />
            );
          }

          return (
            <BottomContent
              title={effectiveContentProps.sheetTitle || ""}
              description={effectiveContentProps.sheetDescription || ""}
              cancelText={effectiveContentProps.cancelText}
              confirmText={effectiveContentProps.confirmText}
              showButtons={sheetBtn ?? effectiveContentProps.sheetBtn ?? true}
              primaryFillsRest={effectiveContentProps.primaryFillsRest || false}
              primaryIsConfirm={effectiveContentProps.primaryIsConfirm ?? true}
              subtitle={effectiveContentProps.subtitle || ""}
              singleBtn={effectiveContentProps.singleBtn || false}
              singleBtnType={effectiveContentProps.singleBtnType || "filled"}
              singleBtnWidth={effectiveContentProps.singleBtnWidth || "100%"}
              btnStyle={effectiveContentProps.btnStyle || "vertical"}
              dualBtnWidth={effectiveContentProps.dualBtnWidth || null}
              secondaryWidth={effectiveContentProps.secondaryWidth || 120}
              titleFontSize={
                effectiveContentProps.titleFontSize || FontSizes.xl
              }
              descriptionFontSize={
                effectiveContentProps.descriptionFontSize || FontSizes.sm
              }
              showHeaderImage={effectiveContentProps.showHeaderImage || false}
              headerImage={effectiveContentProps.headerImage || null}
              headerImageStyle={
                effectiveContentProps.headerImageStyle || {
                  width: 40,
                  height: 40,
                  resizeMode: "contain",
                }
              }
              lottieSource={effectiveContentProps.lottieSource || null}
              lottieAutoPlay={effectiveContentProps.lottieAutoPlay ?? true}
              lottieLoop={effectiveContentProps.lottieLoop || false}
              lottieStyle={
                effectiveContentProps.lottieStyle || { width: 70, height: 70 }
              }
              textAlign={effectiveContentProps.textAlign || "center"}
              showLottie={effectiveContentProps.showLottie || false}
              onCancel={() => invokeAndClose("onCancel")}
              onConfirm={() => invokeAndClose("onConfirm")}
              {...effectiveContentProps}
              descriptionColor={effectiveContentProps.descriptionColor}
              descriptionStyle={effectiveContentProps.descriptionStyle}
            />
          );
        }}
      />
    </View>
  );
}
