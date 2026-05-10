import React from "react";
import { View, Image, StyleSheet } from "react-native";
import LottieView from "lottie-react-native";
import ThemedGray from "../../../themedui/ThemedGray";
import ThemedText from "../../../themedui/ThemedText";
import ThemedCard from "../../../themedui/ThemedCard";
import { spacing } from "../../../../utils/responsive/Spacing";
import FontSizes from "../../../../constants/FontSize";
import Spacer from "../../../themedui/Spacer";
import { AmountFormat } from "../../../amountbox/utils/PhoneUtils";

const PaymentStatusHeader = ({
  amount = "",
  status = "",
  statusDesc = "",
  icon,
  type = "",
}) => {
  const renderIcon = () => {
    if (type === "success") {
      return (
        <View style={styles.imageWrapper}>
          <LottieView
            source={require("../../../../../assets/animations/transfer_sucess.json")}
            autoPlay
            loop={false}
            style={styles.lottie}
          />
        </View>
      );
    } else {
      return (
        <View style={styles.imageWrapper}>
          <Image
            source={
              icon
                ? icon
                : type === "pending"
                ? require("../../../../../assets/images/iconlist/resultPending.png")
                : require("../../../../../assets/images/iconlist/resultFailed.png")
            }
            style={styles.icon}
            resizeMode="contain"
          />
        </View>
      );
    }
  };

  return (
    <ThemedCard style={styles.allReceiptBox}>
      {renderIcon()}
      <Spacer height={10} />
      <ThemedText style={styles.transferSTitle}>{status}</ThemedText>
      <Spacer height={8} />
      <ThemedGray style={styles.transferS}>{statusDesc}</ThemedGray>
      <Spacer height={5} />
      <ThemedText style={styles.receiptAmount}>
        ₦{AmountFormat(amount)}{" "}
      </ThemedText>
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  allReceiptBox: {
    textAlign: "center",
    padding: spacing.pH10,
    borderRadius: 10,
    alignItems: "center",
  },
  icon: {
    width: 35,
    height: 35,
  },
  imageWrapper: {
    width: 60,
    height: 60,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  lottie: {
    width: 100,
    height: 100,
  },
  transferSTitle: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.md,
  },
  transferS: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.sm,
  },
  receiptAmount: {
    fontFamily: "Poppins-Medium",
    fontSize: FontSizes.xl,
  },
});

export default PaymentStatusHeader;
