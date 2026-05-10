import React, { useRef } from "react";
import { View, StyleSheet } from "react-native";
import ThemedScrolled from "../../components/themedui/ThemedScrolled";
import { GlobalStyles } from "../../constants/Colors";
import TrnsRcpCardWrapper from "./components/TrnsRcpCardWrapper";
import TrnsRcpContent from "./components/TrnsRcpContent";
import TrnsRcpFooter from "./components/TrnsRcpFooter";
import { useRoute } from "@react-navigation/native";
import { shareReceiptImage } from "./utils/TransactionUtils";
import DeferredRender from "../../components/loaders/DeferredRender";
export default function TransactionReceipt() {
  const route = useRoute();
  const contentRef = useRef(null);

  // receiptDetails here is the array used to render the list rows
  // transactionNo may also be passed explicitly via navigation
  const { receiptDetails, transactionNo, amount, dateTime, provider } =
    route.params || {};

  // ---------- share handler ----------
  const handleShareAsImage = async () => {
    try {
      await shareReceiptImage(contentRef, {
        receiptDetails,
        transactionNo,
        amount,
        dateTime,
        filePrefix: "Receipt",
        format: "jpg",
        quality: 0.92,
        delayMs: 120,
        cleanup: true,
      });
    } catch (err) {
      console.warn("Share receipt failed:", err);
    }
  };
  // ---------- end share handler ----------

  return (
    <>
      <ThemedScrolled style={GlobalStyles.allContainer}>
        <View style={[styles.tReciptScn, { flex: 1 }]}>
          <DeferredRender minVisibleMs={300} fullScreen={true}>
            <View
              ref={contentRef}
              collapsable={false}
              style={{ width: "100%" }}
            >
              <TrnsRcpCardWrapper>
                <TrnsRcpContent
                  amount={amount || "N/A"}
                  dateTime={dateTime || "N/A"}
                  paymentDetails={receiptDetails}
                />
              </TrnsRcpCardWrapper>
            </View>
          </DeferredRender>
        </View>
      </ThemedScrolled>

      <TrnsRcpFooter onSharePress={handleShareAsImage} />
    </>
  );
}

const styles = StyleSheet.create({
  tReciptScn: {
    alignItems: "center",
  },
  loadertReciptScn: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
