import { View } from "react-native";
import PaymentDetailsList from "../../../components/modal/paymentmodal/PaymentDetailsList";
import React from "react";

const TransDetails = ({
  paymentDetails = [],
  headerTitle = "Transaction Details",
  tc = true,
}) => {
  return (
    <View>
      <PaymentDetailsList
        paymentDetails={paymentDetails}
        tc={tc}
        headerTitle={headerTitle}
      />
    </View>
  );
};

export default TransDetails;
