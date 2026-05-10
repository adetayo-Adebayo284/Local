import React from "react";
import { Image, View, Pressable } from "react-native";
import ThemedView from "../../themedui/ThemedView";
import ThemedCard from "../../themedui/ThemedCard";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import Spacer from "../../themedui/Spacer";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";
import { useNavigation } from "@react-navigation/native";
import { useThemeColors } from "../../../context/useThemeColors";

const PaymentDetailsList = ({
  paymentDetails,
  tc = false,
  vc = false,
  headerTitle = false,
}) => {
  const theme = useThemeColors();
  const navigation = useNavigation();

  // Pick container depending on props
  let Container = View;
  if (tc) Container = ThemedCard;
  else if (!vc) Container = ThemedView;

  return (
    <Container style={styles.section}>
      {headerTitle && (
        <>
          <ThemedText style={styles.headerTitle}>{headerTitle}</ThemedText>
          <Spacer height={20} />
        </>
      )}

      {paymentDetails.map((item, index) => {
        const iconStyle = item.iconSize
          ? { width: item.iconSize.width, height: item.iconSize.height }
          : styles.payimg;

        const iconTintStyle = item.useTint
          ? { tintColor: theme.constColor }
          : {};
        const valueTextStyle = item.useTint
          ? { color: theme.constColor, fontSize: 14 }
          : { fontSize: 14 };

        //  logic to handle both onPress and navigation
        const handlePress = item.pressable
          ? () => {
              if (item.onPress) item.onPress();
              if (item.navigateTo)
                navigation.navigate(item.navigateTo, item.navigateParams || {});
            }
          : undefined;

        return (
          <React.Fragment key={index}>
            <View style={styles.row}>
              {/* Label with optional icon */}
              {item.icon &&
              (item.iconPosition === "beforeLabel" ||
                item.iconPosition === "afterLabel") ? (
                <Pressable
                  disabled={!item.pressable}
                  onPress={handlePress} // use wrapped press
                  style={{ flexDirection: "row", alignItems: "center" }}
                >
                  {item.iconPosition === "beforeLabel" && (
                    <Image
                      source={item.icon}
                      style={[
                        iconStyle,
                        { marginRight: 5, marginLeft: 0 },
                        iconTintStyle,
                      ]}
                      resizeMode="contain"
                    />
                  )}
                  <ThemedGray style={styles.label}>{item.label}</ThemedGray>
                  {item.iconPosition === "afterLabel" && (
                    <Image
                      source={item.icon}
                      style={[
                        iconStyle,
                        { marginLeft: 5, marginRight: 0 },
                        iconTintStyle,
                      ]}
                      resizeMode="contain"
                    />
                  )}
                </Pressable>
              ) : (
                <ThemedGray style={styles.label}>{item.label}</ThemedGray>
              )}

              {/* Value with optional icon */}
              {item.icon &&
              (item.iconPosition === "beforeValue" ||
                item.iconPosition === undefined) ? (
                <Pressable
                  disabled={!item.pressable}
                  onPress={handlePress} // use wrapped press
                  style={{ flexDirection: "row", alignItems: "center" }}
                >
                  <Image
                    source={item.icon}
                    style={[iconStyle, iconTintStyle]}
                    resizeMode="contain"
                  />
                  <ThemedText style={valueTextStyle}>{item.value}</ThemedText>
                </Pressable>
              ) : item.icon && item.iconPosition === "afterValue" ? (
                <Pressable
                  disabled={!item.pressable}
                  onPress={handlePress}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  style={{ flexDirection: "row", alignItems: "center" }}
                >
                  <ThemedText style={valueTextStyle}>{item.value}</ThemedText>
                  <Image
                    source={item.icon}
                    style={[iconStyle, iconTintStyle]}
                    resizeMode="contain"
                  />
                </Pressable>
              ) : (
                <ThemedText
                  style={[
                    styles.value,
                    item.useTint ? { color: theme.constColor } : {},
                  ]}
                >
                  {item.value}
                </ThemedText>
              )}
            </View>
            <Spacer height={10} />
          </React.Fragment>
        );
      })}
    </Container>
  );
};

export default PaymentDetailsList;

const styles = {
  section: {
    borderRadius: 10,
    padding: spacing.pH12,
  },
  headerTitle: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Medium",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  label: {
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    textTransform: "capitalize",
  },
  value: {
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    textTransform: "capitalize",
    flexShrink: 1,
    flexWrap: "wrap",
    textAlign: "right",
    maxWidth: "65%",
  },

  payimg: {
    height: 20,
    width: 20,
    marginRight: 10,
  },
};
