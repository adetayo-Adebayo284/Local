import React, { useEffect, useRef } from "react";
import { StyleSheet, Pressable, Animated } from "react-native";
import MoreServiceItem from "./MoreServiceItem";
import ThemedCard from "../themedui/ThemedCard";
import { useThemeColors } from "../../context/useThemeColors";
import { useNavigation } from "@react-navigation/native";
import { spacing } from "../../utils/responsive/Spacing";
import AmountHeader from "../amountbox/AmountHeader";
import FontSizes from "../../constants/FontSize";
import IconsMap from "../icons/IconsMap";
import Spacer from "../themedui/Spacer";

const MoreServBtn = ({
  showRecentModal,
  setShowRecentModal,
  services = [],
  sectionTitle = "More Services",
  animateIn = false,
}) => {
  const navigation = useNavigation();
  const theme = useThemeColors();

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (animateIn) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();

      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [animateIn]);

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ translateY }],
      }}
    >
      <Pressable
        onTouchStart={() => {
          if (showRecentModal) setShowRecentModal(false);
        }}
      >
        <ThemedCard style={styles.container}>
          <AmountHeader title={sectionTitle} />
          <Spacer height={15} />
          {services.map((item) => {
            const IconResolved =
              item.icon && IconsMap[item.icon] ? IconsMap[item.icon] : null;

            return (
              <MoreServiceItem
                key={item.id}
                title={item.title}
                description={item.description}
                iconComponent={IconResolved}
                onPress={() => navigation.navigate(item.route)}
              />
            );
          })}
        </ThemedCard>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.pH16,
    borderRadius: 10,
    width: "100%",
  },
  subheader: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
    marginBottom: spacing.pV10,
  },
});

export default MoreServBtn;
