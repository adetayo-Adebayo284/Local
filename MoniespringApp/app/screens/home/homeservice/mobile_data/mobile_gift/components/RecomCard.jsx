import React from "react";
import { Text } from "react-native";
import ThemedView from "../../../../../../components/themedui/ThemedView";
import ThemedText from "../../../../../../components/themedui/ThemedText";
import ThemedGray from "../../../../../../components/themedui/ThemedGray";
import Spacer from "../../../../../../components/themedui/Spacer";
import ThemedBtn from "../../../../../../components/themedui/ThemedBtn";
import FontSizes from "../../../../../../constants/FontSize";
import { PriceFormat } from "../../../../../../components/amountbox/utils/PhoneUtils";
import styles from "../../styles/DataBundleStyle";

const RecomCard = React.memo(function RecomCard({
  item,
  width,
  spacing,
  onPress,
}) {
  
  return (
    <ThemedView style={[styles.recomCard, { width, marginRight: spacing }]}>
      <ThemedGray style={styles.recomTitle}>{item.title}</ThemedGray>

      <Spacer height={2} />

      <ThemedText style={styles.recomQuota}>
        {item.quota ?? ""}{" "}
        <ThemedGray style={styles.recomDuration}>
          /{item.duration ?? ""}
        </ThemedGray>
      </ThemedText>

      <Text style={styles.recomStockLeft}>{item.stockleft ?? ""}</Text>

      <ThemedText style={styles.recomPrice}>
        ₦{PriceFormat(item.price)}
      </ThemedText>

      <Spacer height={5} />

      <ThemedBtn
        title={"Buy"}
        onPress={onPress}
        paddingVertical={4}
        fontSize={FontSizes.sm}
        width={"100%"}
      />

      <Spacer height={6} />
    </ThemedView>
  );
});

export default RecomCard;
