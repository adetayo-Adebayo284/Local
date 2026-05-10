import ThemedScrolled from "../../components/themedui/ThemedScrolled";

import ThemedBtn from "../../components/themedui/ThemedBtn";
import TransDheade from "./components/TransDheade";
import TransDetails from "./components/TransDetails";
import Spacer from "../../components/themedui/Spacer";
import ThemedView from "../../components/themedui/ThemedView";
import { GlobalStyles } from "../../constants/Colors";
import { useSelector } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";
import { getPaymentDetailsData } from "./data/PaymentDetailsData";
import { getMorePayDetails } from "./data/MorePayDetailsData";
import { TrnRcptDetailsData } from "./data/TrnRcptDetailsData";
import { selectCurrentTransaction } from "../../Redux/utils/TransactionSlice";
import TransactionEmptyState from "./components/TransactionEmptyState";
import { SpringcashIc } from "../../components/icons/transactionIcons/TransactionIconsMap";
import {
  SERVICE_PROVIDER_ICONS,
  SERVICE_PROVIDER_NAMES,
} from "./components/TransactionFilterMap";

import { normalizeProviderKey } from "./components/TransactionFilterMap";

import React from "react";

const TransactionDetailsScrn = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const passedTransaction = route.params?.transaction;

  // Fallback to redux if nothing was passed
  const currentTxn = useSelector(selectCurrentTransaction);
  const { details: rawDetails, serviceKey } = passedTransaction
    ? {
        details: passedTransaction.details || passedTransaction,
        serviceKey: passedTransaction.serviceKey || "airtime",
      }
    : currentTxn || {};

  if (!rawDetails) {
    return <TransactionEmptyState description="No Transaction Details Found" />;
  }

  const normalizedDetails = {
    ...rawDetails,
    ...(rawDetails.meta || {}),
  };

  const serviceType =
    serviceKey || normalizedDetails?.transactionType || "airtime";

  const paymentDetailsData = getPaymentDetailsData(
    normalizedDetails,
    serviceType
  );
  const morePayDetails = getMorePayDetails(normalizedDetails, serviceType);

  const providerKey = normalizeProviderKey(normalizedDetails?.provider);

  const getIconSource = () => {
    if (serviceType.toLowerCase() === "springcash") {
      return { isComponent: true, component: <SpringcashIc size={30} /> };
    }

    const providerKey = normalizeProviderKey(normalizedDetails?.provider);
    const iconSource =
      SERVICE_PROVIDER_ICONS[providerKey] ||
      require("../../../assets/images/iconlist/default_op.png");

    return { isComponent: false, source: iconSource };
  };

  const displayProviderName =
    serviceType.toLowerCase() === "springcash"
      ? "Springcash Bonus"
      : SERVICE_PROVIDER_NAMES[normalizedDetails?.provider] ||
        normalizedDetails?.provider ||
        "Unknown";
  return (
    <>
      <ThemedScrolled style={GlobalStyles.allContainer}>
        <Spacer height={20} />
        <TransDheade
          type={normalizedDetails?.status || "Error Loading Status"}
          amount={normalizedDetails?.amount || 0}
          title={displayProviderName}
          imgSource={getIconSource()}
          morePayDetails={morePayDetails}
        />

        <Spacer height={10} />
        <TransDetails
          paymentDetails={paymentDetailsData}
          headerTitle="Transaction Details"
          tc={true}
        />
      </ThemedScrolled>

      <ThemedView style={GlobalStyles.bottomContainer}>
        <ThemedBtn
          title={
            normalizedDetails?.status?.toLowerCase() === "success" &&
            serviceType.toLowerCase() !== "springcash"
              ? "View Receipt"
              : "Customer Support"
          }
          onPress={() => {
            if (
              normalizedDetails?.status?.toLowerCase() === "success" &&
              serviceType.toLowerCase() !== "springcash"
            ) {
              // navigation.navigate("TransactionReceipt", {
              //   receiptDetails: TrnRcptDetailsData(
              //     normalizedDetails,
              //     serviceType
              //   ),
              //   amount: normalizedDetails?.amount || "0",
              //   dateTime: normalizedDetails?.date || "N/A",
              // });
              navigation.navigate("TransactionReceipt", {
                receiptDetails: TrnRcptDetailsData(
                  normalizedDetails,
                  serviceType
                ),
                transactionNo:
                  normalizedDetails?.transactionNo ||
                  normalizedDetails?.txn_id ||
                  normalizedDetails?.id,
                amount: normalizedDetails?.amount || "0",
                dateTime: normalizedDetails?.date || "N/A",
              });
            } else {
              navigation.navigate("TestingScreen");
            }
          }}
          paddingVertical={12}
          width="90%"
          fontSize={16}
        />
      </ThemedView>
    </>
  );
};

export default TransactionDetailsScrn;
