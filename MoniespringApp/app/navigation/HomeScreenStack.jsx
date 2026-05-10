import AirtimeScrn from "../screens/home/homeservice/airtime/AirtimeScrn";
import MobileData from "../screens/home/homeservice/mobile_data/MobileData";
import UssdCodes from "../screens/home/homeservice/airtime/ussdcodes/UssdCodes";
import PaymentSummary from "../components/modal/paymentmodal/screens/PaymentSummary";
import { View } from "react-native";
import { Colors } from "../constants/Colors";
import TestingScreen from "../screens/TestingScreen";
import AddMoneyScrn from "../components/modal/paymentmodal/screens/AddMoneyScrn";
import TransactionHistory from "../screens/transactions/TransactionHistory";
import TransactionDetailsScrn from "../screens/transactions/TransactionDetailsScrn";
import ThemedText from "../components/themedui/ThemedText";
import HomeMoreScreen from "../screens/home/moreservice/HomeMoreScreen";
import TransactionReceipt from "../screens/transactions/TransactionReceipt";
import SpringAssets from "../screens/springasset/SpringAssets";
import SpringTotalAsset from "../screens/springasset/SpringTotalAsset";
import SpringCashHistory from "../screens/springasset/SpringCashHistory";
import NotificationMessgScrn from "../screens/home/notificationMessage/NotificationMessgScrn";
import {
  HistoryTapIcon,
  HeaderTextButton,
} from "../utils/BackWithKeyboardDismiss";
import ReferAndEarnScrn from "../screens/home/homeservice/referEarn/ReferAndEarnScrn";
import ReferralHistScrn from "../screens/home/homeservice/referEarn/ReferralHistScrn";
import BackWithKeyboardDismiss from "../utils/BackWithKeyboardDismiss";
import TransferToBnkScrn from "../screens/home/Transfer/toBank/TransferToBnkScrn";
import TransferToMonScrn from "../screens/home/Transfer/toMoniespring/TransferToMonScrn";
import Ref from "../screens/Ref";

import FontSizes from "../constants/FontSize";

export const HomeScreens = [
  //AIRTIME
  {
    name: "AirtimeScrn",
    component: AirtimeScrn,
    options: ({ navigation }) => {
      return {
        title: "Airtime",
        headerRight: () => (
          <HistoryTapIcon
            onPress={() =>
              navigation.navigate("TransactionHistory", { filter: "airtime" })
            }
          />
        ),
      };
    },
  },

  // DATA
  {
    name: "MobileData",
    component: MobileData,
    options: ({ navigation }) => {
      return {
        title: "Mobile Data",
        headerRight: () => (
          <HistoryTapIcon
            onPress={() =>
              navigation.navigate("TransactionHistory", {
                filter: "mobile_data",
              })
            }
          />
        ),
      };
    },
  },

  // TRANSFER
  {
    name: "TransferToBnkScrn",
    component: TransferToBnkScrn,
    options: ({ navigation }) => {
      return {
        title: "To Bank",
        headerRight: () => (
          <HistoryTapIcon
            onPress={() =>
              navigation.navigate("TransactionHistory", {
                filter: "mobile_data",
              })
            }
          />
        ),
      };
    },
  },
  // TRANSFER
  {
    name: "TransferToMonScrn",
    component: TransferToMonScrn,
    options: ({ navigation }) => {
      return {
        title: "To Moniespring",
        headerRight: () => (
          <HistoryTapIcon
            onPress={() =>
              navigation.navigate("TransactionHistory", {
                filter: "mobile_data",
              })
            }
          />
        ),
      };
    },
  },

  //HOMEMORE ITEMS
  {
    name: "HomeMoreScreen",
    component: HomeMoreScreen,
    options: { title: "More Services" },
  },

  //USDD CODES
  {
    name: "UssdCodes",
    component: UssdCodes,
    options: { title: "USSD codes" },
  },
  //Transaction History
  {
    name: "TransactionHistory",
    component: TransactionHistory,
    options: ({ navigation }) => {
      return {
        title: "Transactions",
        headerRight: () => (
          <View style={{ marginRight: 20 }}>
            <ThemedText>Download</ThemedText>
          </View>
        ),
      };
    },
  },

  //Transaction Details
  {
    name: "TransactionDetailsScrn",
    component: TransactionDetailsScrn,
    options: { title: "Transaction Details" },
  },

  //Transaction Receipt
  {
    name: "TransactionReceipt",
    component: TransactionReceipt,
    options: { title: "Transaction Receipt" },
  },

  {
    name: "TestingScreen",
    component: TestingScreen,
    options: { title: "Test Screen" },
  },

  // Payment Summary
  {
    name: "PaymentSummary",
    component: PaymentSummary,
    options: { title: "" },
  },
  {
    name: "AddMoneyScrn",
    component: AddMoneyScrn,
    options: { title: "Add Money" },
  },
  {
    name: "SpringAssets",
    component: SpringAssets,
    options: { title: "Spring Assets" },
  },
  {
    name: "SpringTotalAsset",
    component: SpringTotalAsset,
    options: { title: "Balance Account" },
  },
  {
    name: "SpringCashHistory",
    component: SpringCashHistory,
    options: { title: "Springcash History" },
  },
  {
    name: "NotificationMessgScrn",
    component: NotificationMessgScrn,
    options: { title: "Notifications" },
  },
  {
    name: "Ref",
    component: Ref,
    options: { title: "Notifications" },
  },

  {
    name: "ReferAndEarnScrn",
    component: ReferAndEarnScrn,
    options: {
      title: "",
      headerBackImage: () => <BackWithKeyboardDismiss color={Colors.black} />,
      headerBackTitleVisible: false,
      headerStyle: {
        backgroundColor: Colors.tintLighter,
        elevation: 0,
        shadowOpacity: 0,
        shadowColor: "transparent",
        borderBottomWidth: 0,
        height: 80,
      },
      headerRight: () => (
        <HeaderTextButton
          label="Rules"
          onPress={() => console.log("Rules pressed")}
        />
      ),
    },
  },

  {
    name: "ReferralHistScrn",
    component: ReferralHistScrn,
    options: {
      title: "",
      headerBackImage: () => <BackWithKeyboardDismiss color={Colors.black} />,
      headerBackTitleVisible: false,
      headerTintColor: Colors.black,
      headerStyle: {
        backgroundColor: Colors.tintLighter,
        elevation: 0,
        shadowOpacity: 0,
        shadowColor: "transparent",
        borderBottomWidth: 0,
        height: 80,
      },
    },
  },
];
