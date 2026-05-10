import React, { forwardRef, useState } from "react";
import { View, Text, TextInput, Image, Pressable } from "react-native";

import ClearInputBtn from "../ClearInputBtn";

const InputFieldContainer = forwardRef(
  (
    {
      theme,
      styles,
      isActive,
      value,
      onChangeText,
      handleTextChange,
      editable,
      placeholder,
      keyboardType,
      autoCapitalize,
      autoCorrect,
      autoComplete,
      maxLength,
      showFlag,
      imagePress,
      imageOnPress,
      flagImage,
      flagWidth = 22,
      flagHeight = 16,
      flagIconComponent,
      showIconComp,
      showDrp,
      showCountryCode,
      countryCode,
      showDivider,
      showBeneficiaryIcon,
      beneficiaryPress,
      beneficiaryIconComponent,
      beneficiaryIconSource,
      beneficiaryIconSize = 22,

      onFocus,
      onBlur,

      onSubmitEditing,
      returnKeyType = "done",
      blurOnSubmit = true,
      multiline = false,
    },
    inputRef
  ) => {
    const [imageError, setImageError] = useState(false);

    const parsedMaxLength =
      typeof maxLength === "number" && isFinite(maxLength) && maxLength > 0
        ? Math.floor(maxLength)
        : undefined;

    const renderIconSafely = (comp) => {
      // if it's already an element (e.g. <EmailIc />), render it directly
      if (React.isValidElement(comp)) return comp;
      // if it's a component reference (function/class), create element properly
      if (typeof comp === "function") return React.createElement(comp);
      return null;
    };

    const renderFlag = () => {
      // 1) If caller explicitly forces icon & icon provided -> render icon safely
      if (showIconComp && flagIconComponent) {
        const safe = renderIconSafely(flagIconComponent);
        if (safe) return safe;
      }

      // 2) Otherwise try image first (if available and not errored and not forced off)
      if (flagImage && !imageError && !showIconComp) {
        return (
          <Image
            source={flagImage}
            style={[styles.flag, { width: flagWidth, height: flagHeight }]}
            onError={() => setImageError(true)}
          />
        );
      }

      // 3) If image not used or errored, render icon if provided
      if (flagIconComponent) {
        const safe = renderIconSafely(flagIconComponent);
        if (safe) return safe;
      }

      // 4) Final fallback: small placeholder using countryCode or '?'
      const label =
        typeof countryCode === "string" && countryCode.trim().length > 0
          ? countryCode.replace(/\+|\s/g, "").slice(0, 2).toUpperCase()
          : "?";

      return (
        <View
          style={[
            styles.flag,
            {
              width: flagWidth,
              height: flagHeight,
              minWidth: flagWidth,
              minHeight: flagHeight,
              alignItems: "center",
              justifyContent: "center",

              borderRadius: 4,
            },
          ]}
          pointerEvents="none"
        >
          <Text style={{ fontSize: 10, fontWeight: "600", color: theme.text }}>
            {label}
          </Text>
        </View>
      );
    };

    const FlagWrapper = ({ children }) =>
      imagePress ? (
        <Pressable
          onPress={imageOnPress}
          style={styles.flagRow}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          android_ripple={{
            color: theme.ripple,
            borderless: false,
            radius: 300,
          }}
        >
          {children}
        </Pressable>
      ) : (
        <View style={styles.flagRow}>{children}</View>
      );

    const renderBeneficiaryIcon = () => {
      // 1) if a component/element was passed
      if (beneficiaryIconComponent) {
        const safe = renderIconSafely(beneficiaryIconComponent);
        if (safe) return safe;
      }

      // 2) if an image source was passed
      if (beneficiaryIconSource) {
        return (
          <Image
            source={beneficiaryIconSource}
            style={[
              styles.beneficiaryIconIc,
              { width: beneficiaryIconSize, height: beneficiaryIconSize },
            ]}
          />
        );
      }

      // 3) fallback to default bundled asset
      return (
        <Image
          source={require("../../../../assets/images/iconlist/pick_contact.png")}
          style={styles.beneficiaryIconIc}
        />
      );
    };

    return (
      <View
        style={[
          styles.inputCont,
          isActive && { borderColor: theme.constColor },
          { backgroundColor: theme.bgPrimary },
        ]}
      >
        {showFlag && (
          <>
            <FlagWrapper>
              {renderFlag()}

              {showDrp && (
                <Image
                  source={require("../../../../assets/images/iconlist/input_dropdown.png")}
                  style={styles.dropImage}
                />
              )}

              {showCountryCode && (
                <Text style={[styles.countryCode, { color: theme.text }]}>
                  {countryCode}
                </Text>
              )}
            </FlagWrapper>

            {showDivider && <View style={styles.divider} />}
          </>
        )}

        <TextInput
          ref={inputRef}
          style={[styles.input, { color: theme.text }]}
          placeholder={placeholder}
          placeholderTextColor="#9e98b3"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          autoComplete={autoComplete}
          value={value}
          onChangeText={handleTextChange}
          onFocus={onFocus}
          onBlur={onBlur}
          maxLength={parsedMaxLength}
          editable={editable}
          selectionColor={theme.constColor}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          blurOnSubmit={blurOnSubmit}
          multiline={multiline}
        />

        {editable && isActive && value?.length > 0 && (
          <ClearInputBtn onPress={() => onChangeText("")} />
        )}

        {showBeneficiaryIcon && (
          <Pressable
            style={[styles.beneficiaryIcon, { backgroundColor: theme.tint }]}
            onPress={beneficiaryPress}
          >
            {renderBeneficiaryIcon()}
          </Pressable>
        )}
      </View>
    );
  }
);

export default InputFieldContainer;
