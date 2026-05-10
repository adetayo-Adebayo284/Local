import React, { useEffect } from "react";
import { View, Image } from "react-native";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedBtn from "../../../components/themedui/ThemedBtn";
import Spacer from "../../../components/themedui/Spacer";
import styles from "../styles/TransactionStyles";
import Loader from "../../../components/loaders/Loader";
import { useLoader } from "../../../components/loaders/hooks/useLoader";

const TransactionEmptyState = ({
  description,
  image,
  showButton = false,
  onButtonPress,
  buttonTitle = "Retry",
  refreshing = false,
}) => {
  const { showLoader, hideLoader, loaderProps } = useLoader();

  // When refreshing = true, automatically show loader in "ui" mode
  useEffect(() => {
    if (refreshing) {
      showLoader("ui");
    } else {
      hideLoader();
    }
  }, [refreshing]);

  return (
    <View style={styles.emptyStateWrap}>
      {image && (
        <Image
          source={typeof image === "string" ? { uri: image } : image}
          style={styles.emptyStateImage}
        />
      )}

      {description && (
        <ThemedText style={styles.emptyStateText}>{description}</ThemedText>
      )}

      {!refreshing && showButton && (
        <>
          <Spacer height={10} />
          <ThemedBtn
            onPress={onButtonPress}
            paddingVertical={12}
            type="outline"
            width="30%"
            title={buttonTitle}
          />
        </>
      )}

      {/* Global Loader (UI mode) */}
      <Loader {...loaderProps} />
    </View>
  );
};

export default TransactionEmptyState;
