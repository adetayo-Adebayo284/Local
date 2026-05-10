import ThemeOpt from "../screens/settings/backgroundthm/ThemeOpt";
import Setting from "../screens/settings/Setting";
import AutoLockOpt from "../screens/settings/loginsettings/AutoLockOpt";
import Logmenu from "../screens/settings/loginsettings/Logmenu";
import Paymenu from "../screens/settings/paymentsettings/Paymenu";
import PaymentSucess from "../screens/settings/paymentsettings/PaymentSucess";
import VerifyLoginPass from "../screens/settings/loginsettings/VerifyLoginPass";
import SplashScreen from "../screens/settings/backgroundthm/SplashScreen";
import PaymentPinReminder from "../screens/settings/paymentsettings/PaymentPinReminder";
import PaymentStatus from "../components/modal/paymentmodal/screens/PaymentStatus";
import AccountLimit from "../screens/me/accountLimit/AccountLimit";
import ChangeLoginPwd from "../screens/settings/loginsettings/ChangeLoginPwd";
import SetNotifcations from "../screens/settings/setNotification/SetNotifcations";
import PaymentPinSetup from "../screens/settings/paymentsettings/PaymentPinSetup";
import FeedBackScr from "../screens/me/feedback/FeedBackScr";
import EmailAlertSubScrn from "../screens/settings/setNotification/emailAlert/EmailAlertSubScrn";
import SmsAlertSubScrn from "../screens/settings/setNotification/smsAlert/SmsAlertSubScrn";

import BackWithKeyboardDismiss from "../utils/BackWithKeyboardDismiss";
import { Colors } from "../constants/Colors";

export const settingsScreens = [
  {
    name: "ThemeOpt",
    component: ThemeOpt,
    options: { title: "App Appearance" },
  },
  {
    name: "SplashScreen",
    component: SplashScreen,
    options: { title: "", headerShown: false },
  },
  {
    name: "PaymentSucess",
    component: PaymentSucess,
    options: { title: "", headerShown: false },
  },
  {
    name: "PaymentStatus",
    component: PaymentStatus,
    options: { title: "", headerShown: false },
  },
  { name: "Logmenu", component: Logmenu, options: { title: "Login Settings" } },
  {
    name: "AutoLockOpt",
    component: AutoLockOpt,
    options: { title: "Auto-lock Setting" },
  },
  {
    name: "Paymenu",
    component: Paymenu,
    options: { title: "Payment Setting" },
  },
  {
    name: "SmsAlertSubScrn",
    component: SmsAlertSubScrn,
    options: { title: "SMS Subscription" },
  },
  {
    name: "EmailAlertSubScrn",
    component: EmailAlertSubScrn,
    options: { title: "Email Subscription" },
  },
  // {
  //   name: "VerifyLoginPass",
  //   component: VerifyLoginPass,
  //   options: { title: "" },
  // },
  {
    name: "ChangeLoginPwd",
    component: ChangeLoginPwd,
    options: { title: "" },
  },
  {
    name: "PaymentPinReminder",
    component: PaymentPinReminder,
    options: { title: "" },
  },

  {
    name: "AccountLimit",
    component: AccountLimit,
    options: { title: "Account Limit" },
  },
  {
    name: "SetNotifcations",
    component: SetNotifcations,
    options: { title: "Notification Settings" },
  },
  {
    name: "PaymentPinSetup",
    component: PaymentPinSetup,
    options: { title: "Set PIN" },
  },
  {
    name: "FeedBackScr",
    component: FeedBackScr,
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
    },
  },

  ,
  { name: "Setting", component: Setting, options: { title: "Settings" } },
];
