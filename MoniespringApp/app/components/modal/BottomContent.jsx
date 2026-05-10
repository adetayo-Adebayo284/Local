import React from "react";
import { View, StyleSheet, Image } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";
import LottieView from "lottie-react-native";
import Spacer from "../themedui/Spacer";
import ThemedText from "../themedui/ThemedText";
import ThemedBtn from "../themedui/ThemedBtn";
import FontSizes from "../../constants/FontSize";
import { spacing } from "../../utils/responsive/Spacing";
import BottomSheetList from "../customBottmSheet/components/BottomSheetList";
const BottomContent = ({
  title = "",
  description = "",
  descriptionColor,
  descriptionStyle,
  subtitle = "",
  cancelText = "",
  confirmText = "",
  onCancel,
  onConfirm,
  singleBtn = false,
  singleBtnType = "filled",
  singleBtnWidth = null,
  btnStyle = "vertical",
  dualBtnWidth = null,
  secondaryWidth = 120,
  primaryFillsRest = false,
  primaryIsConfirm = true,
  showButtons = true,
  titleFontSize = FontSizes.xl,
  descriptionFontSize = FontSizes.sm,
  showHeaderImage = false,
  headerImage = null,
  headerImageStyle = { width: 40, height: 40, resizeMode: "contain" },
  showLottie = false,
  lottieSource = null,
  lottieAutoPlay = true,
  lottieLoop = false,
  lottieStyle = { width: 70, height: 70 },
  textAlign = "center",
  listProps = null,
  children = null,
}) => {
  const theme = useThemeColors();

  const fixedBtnStyle = (isPrimary) => {
    if (primaryFillsRest) {
      if (isPrimary) return { flex: 1 };
      return { width: secondaryWidth };
    }
    const width = dualBtnWidth || 140;
    return { width };
  };

  const singleStyle = singleBtnWidth
    ? { width: singleBtnWidth }
    : primaryFillsRest
    ? { flex: 1 }
    : { width: "100%" };

  return (
    <View style={[styles.modal, { backgroundColor: theme.bgSecondary }]}>
      {showLottie && lottieSource && (
        <View style={styles.centerRow}>
          <Spacer height={5} />
          <LottieView
            source={lottieSource}
            autoPlay={lottieAutoPlay}
            loop={lottieLoop}
            style={[styles.lottie, lottieStyle]}
            resizeMode="cover"
          />
          <Spacer height={10} />
        </View>
      )}

      {showHeaderImage && headerImage && (
        <View style={styles.centerRow}>
          <Image
            source={headerImage}
            style={[styles.headerImage, headerImageStyle]}
          />
          <Spacer height={10} />
        </View>
      )}

      {!!title && (
        <>
          {typeof title === "string" ? (
            <ThemedText
              style={[styles.title, { fontSize: titleFontSize, textAlign }]}
            >
              {title}
            </ThemedText>
          ) : (
            title
          )}
          <Spacer height={10} />
        </>
      )}

      {!!description && (
        <>
          <ThemedText
            style={[
              styles.message,
              { fontSize: descriptionFontSize, textAlign },
              descriptionColor ? { color: descriptionColor } : null,
              descriptionStyle || null,
            ]}
          >
            {description}
          </ThemedText>
          <Spacer height={15} />
        </>
      )}

      {!!subtitle && (
        <ThemedText
          style={[
            styles.message,
            {
              color: theme.constColor,
              fontSize: descriptionFontSize,
              textAlign,
            },
          ]}
        >
          {subtitle}
        </ThemedText>
      )}

      {/* Render listProps-driven list (preferred) OR children (custom) */}
      {listProps ? (
        <View style={styles.listContainer}>
          <BottomSheetList {...listProps} />
        </View>
      ) : (
        children
      )}
      {showButtons && (
        <View
          style={[
            btnStyle === "stacked" ? styles.buttonColumn : styles.buttonRow,
          ]}
        >
          {singleBtn ? (
            <View style={styles.singleButtonWrapper}>
              <View style={{ width: singleBtnWidth ? singleBtnWidth : "100%" }}>
                <ThemedBtn
                  type={singleBtnType}
                  onPress={onConfirm || onCancel}
                  title={confirmText || cancelText || "OK"}
                  style={{ width: "90%" }}
                  paddingVertical={13}
                />
              </View>
            </View>
          ) : btnStyle === "stacked" ? (
            <>
              <ThemedBtn
                type="filled"
                onPress={onConfirm}
                title={confirmText}
                style={{ width: "100%" }}
                paddingVertical={13}
              />
              <ThemedBtn
                type="outline"
                onPress={onCancel}
                title={cancelText}
                style={{ width: "100%", marginTop: 12 }}
                paddingVertical={13}
              />
            </>
          ) : primaryIsConfirm ? (
            <>
              <ThemedBtn
                type="outline"
                onPress={onCancel}
                title={cancelText}
                style={[fixedBtnStyle(false), { flexShrink: 0 }]}
                paddingVertical={13}
              />
              <View style={{ width: 10 }} />
              <ThemedBtn
                type="filled"
                onPress={onConfirm}
                title={confirmText}
                paddingVertical={13}
                style={[
                  fixedBtnStyle(true),
                  { flex: primaryFillsRest ? 1 : undefined },
                ]}
              />
            </>
          ) : (
            <>
              <ThemedBtn
                type="outline"
                onPress={onCancel}
                title={cancelText}
                style={[fixedBtnStyle(true), { flexShrink: 0 }]}
              />
              <View style={{ width: 10 }} />
              <ThemedBtn
                type="filled"
                onPress={onConfirm}
                title={confirmText}
                style={[
                  fixedBtnStyle(false),
                  { flex: primaryFillsRest ? 1 : undefined },
                ]}
              />
            </>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  modal: {
    width: "100%",
    // REMOVE flex: 1 → we want content to start from top
    paddingHorizontal: spacing.pH10,
    paddingTop: spacing.pV10,
    paddingBottom: spacing.pV20, // safe bottom padding
  },
  centerRow: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  headerImage: {
    width: 40,
    height: 40,
  },
  lottie: {
    width: 80,
    height: 80,
  },
  title: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Medium",
  },
  message: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    marginTop: 12,
  },
  buttonColumn: {
    flexDirection: "column",
    width: "100%",
    marginTop: spacing.pV10,
  },
  listContainer: {
    width: "100%",
    marginTop: 12,
    // REMOVE maxHeight → let it grow naturally
    // maxHeight: 320,
    flexGrow: 1, // allows list to take available space without centering
  },
  singleButtonWrapper: {
    width: "100%",
    alignSelf: "center",
  },
});

export default BottomContent;
