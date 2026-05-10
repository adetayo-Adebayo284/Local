import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import ThemedCard from "../../../components/themedui/ThemedCard";
import ThemedView from "../../../components/themedui/ThemedView";
import ThemedText from "../../../components/themedui/ThemedText";
import Spacer from "../../../components/themedui/Spacer";
import { spacing } from "../../../utils/responsive/Spacing";
import { Colors } from "../../../constants/Colors";
import FontSizes from "../../../constants/FontSize";
import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";
import PaymentDetailsList from "../../../components/modal/paymentmodal/PaymentDetailsList";

const statusIcons = {
  successful: require("../../../../assets/images/iconlist/resultSuccessful.png"),
  pending: require("../../../../assets/images/iconlist/resultPending.png"),
  failed: require("../../../../assets/images/iconlist/resultFailed.png"),
  reversed: require("../../../../assets/images/iconlist/resultReverse.png"),
};

const TransDheade = ({
  type = "",
  amount = 0,
  title = "",
  imgSource,
  morePayDetails = [],
}) => {
  return (
    <ThemedCard style={styles.TransDheadeSection}>
      <View style={styles.TransDheadeHeader}>
        <ThemedView style={styles.TransDheadeImgWrap}>
          {imgSource.isComponent ? (
            imgSource.component
          ) : (
            <Image
              source={
                imgSource.source
                  ? imgSource.source
                  : require("../../../../assets/images/iconlist/default_op.png")
              }
              style={styles.TransDheadeImg}
            />
          )}
        </ThemedView>

        <Spacer height={2} />
        <ThemedText style={styles.TransDheadeType}>{title}</ThemedText>
        <Spacer height={2} />
        <ThemedText style={styles.TransDheadeAmount}>
          ₦{AmountFormat(amount)}
        </ThemedText>

        <View style={styles.TransDheadStatwrap}>
          <Image
            source={statusIcons[type.toLowerCase()] || statusIcons.successful}
            style={styles.TransDheadestatusIcon}
          />
          <Text
            style={[
              styles.TransDheadeStatus,
              type.toLowerCase() === "failed" && { color: Colors.failed },
              type.toLowerCase() === "pending" && { color: Colors.pending2 },
              type.toLowerCase() === "reversed" && { color: Colors.reversed },
            ]}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </Text>
        </View>
      </View>
      <Spacer height={15} />
      {morePayDetails.length > 0 && (
        <PaymentDetailsList paymentDetails={morePayDetails} tc />
      )}
    </ThemedCard>
  );
};

const styles = StyleSheet.create({
  TransDheadeSection: {
    borderRadius: 10,
    marginBottom: 10,
    position: "relative",
    overflow: "visible",
  },
  TransDheadeHeader: {
    alignItems: "center",
    position: "relative",
  },
  TransDheadeImgWrap: {
    marginTop: -25,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderRadius: 22.5,
  },
  TransDheadeImg: {
    width: 35,
    height: 35,
    borderRadius: 22.5,
    padding: spacing.pH8,
  },
  TransDheadeType: {
    fontSize: FontSizes.sm,
    fontFamily: "Poppins-Regular",
  },
  TransDheadeAmount: {
    fontSize: FontSizes.xl,
    fontFamily: "Poppins-Bold",
    marginVertical: 5,
  },
  TransDheadStatwrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  TransDheadestatusIcon: {
    width: 14,
    height: 14,
    marginRight: 5,
  },
  TransDheadeStatus: {
    color: Colors.sucess,
    fontFamily: "Poppins-Medium",
  },
});

export default TransDheade;
