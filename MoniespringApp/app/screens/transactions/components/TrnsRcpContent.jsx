// components/receipt/ReceiptContent.jsx
import React from "react";
import Spacer from "../../../components/themedui/Spacer";
import PaymentDetailsList from "../../../components/modal/paymentmodal/PaymentDetailsList";
import styles from "../styles/TransactionStyles";
import { View, Text, Image } from "react-native";
import ThemedText from "../../../components/themedui/ThemedText";
import ThemedGray from "../../../components/themedui/ThemedGray";
import { AmountFormat } from "../../../components/amountbox/utils/PhoneUtils";

export default function TrnsRcpContent({ amount, dateTime, paymentDetails }) {
  return (
    <View style={styles.tReciptContn}>
      {/* Logo */}
      <View style={styles.tReciptHrow}>
        <Image
          source={require("../../../../assets/images/iconlist/loaderlo.png")}
          style={styles.tReciptLogIm}
        />
        <ThemedText style={styles.tReciptLogtx}>Moniespring</ThemedText>
      </View>
      <Spacer height={10} />

      <Text style={styles.tReciptAmnt}>₦ {AmountFormat(amount)}</Text>
      <Spacer height={4} />
      <ThemedText style={styles.success}>Successful Transaction</ThemedText>
      <Spacer height={4} />
      <ThemedGray style={styles.tReciptTime}>{dateTime}</ThemedGray>

      <Spacer height={18} />
      <PaymentDetailsList paymentDetails={paymentDetails} vc={true} />

      <Spacer height={24} />
      <ThemedGray style={styles.tReciptFotxt}>
        Enjoy Seamless and Unlimited Free Transfers to All Banks.
      </ThemedGray>
    </View>
  );
}
