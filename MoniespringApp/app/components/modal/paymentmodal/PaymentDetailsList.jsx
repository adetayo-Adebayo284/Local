// components/modals/PaymentModal/PaymentDetailsList.jsx

import React from "react";
import { Image, View } from "react-native";
import ThemedView from "../../themedui/ThemedView";
import ThemedText from "../../themedui/ThemedText";
import ThemedGray from "../../themedui/ThemedGray";
import Spacer from "../../themedui/Spacer";
import { spacing } from "../../../utils/responsive/Spacing";
import FontSizes from "../../../constants/FontSize";

const PaymentDetailsList = ({ paymentDetails }) => {
  return (
    <ThemedView style={styles.section}>
      {paymentDetails.map((item, index) => (
        <React.Fragment key={index}>
          <ThemedView style={styles.row}>
            <ThemedGray style={styles.label}>{item.label}</ThemedGray>
            {item.icon ? (
              <ThemedView
                style={[
                  styles.value,
                  { flexDirection: "row", alignItems: "center" },
                ]}
              >
                <Image
                  source={item.icon}
                  style={styles.payimg}
                  resizeMode="contain"
                />
                <ThemedText style={{ fontSize: 14 }}>{item.value}</ThemedText>
              </ThemedView>
            ) : (
              <ThemedText style={styles.value}>{item.value}</ThemedText>
            )}
          </ThemedView>
          <Spacer height={10} />
        </React.Fragment>
      ))}
    </ThemedView>
  );
};

export default PaymentDetailsList;

const styles = {
  section: {
    borderRadius: 8,
    padding: spacing.pH12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  value: {
    fontSize: FontSizes.xs,
    fontFamily: "Poppins-Regular",
  },
  payimg: {
    height: 20,
    width: 20,
    marginRight: 10,
  },
};
