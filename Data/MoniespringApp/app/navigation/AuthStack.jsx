import Onboarding from "../auth/screen/Onboarding";
import PassEntry from "../auth/login/PassEntry";
import Login from "../auth/login/Login";
import SignNum from "../auth/signup/SignNum";
import SignNumOtp from "../auth/signup/SignNumOtp";
import SignIDveri from "../auth/signup/SignIDveri";
import SignIDEntry from "../auth/signup/SignIDEntry";
import SignEm from "../auth/signup/SignEm";
import SignEmVerify from "../auth/signup/SignEmVerify";
import SignAddress from "../auth/signup/SignAddress";
import SignOccupatn from "../auth/signup/SignOccupatn";
import SignPasscode from "../auth/signup/SignPasscode";
import SignComplete from "../auth/signup/SignComplete";
import PassRecNewPin from "../auth/recover/PassRecNewPin";


//RECOVERY

import PassRecStart from "../auth/recover/passRecStart";
import PassRecOtp from "../auth/recover/PassRecOtp";
import PassRecIdType from "../auth/recover/PassRecIdType";
import PassRecSuccess from "../auth/recover/PassRecSuccess";

export const authScreenStack = [
  {
    name: "Onboarding",
    component: Onboarding,
    options: { headerShown: false },
  },
  { name: "PassEntry", component: PassEntry, options: { title: "" } },
  {
    name: "Login",
    component: Login,
    options: { title: "" },
  },
  {
    name: "SignNum",
    component: SignNum,
    options: { title: "" },
  },
  { name: "SignNumOtp", component: SignNumOtp, options: { title: "" } },
  { name: "SignIDveri", component: SignIDveri, options: { title: "" } },
  { name: "SignIDEntry", component: SignIDEntry, options: { title: "" } },
  { name: "SignEm", component: SignEm, options: { title: "" } },
  { name: "SignEmVerify", component: SignEmVerify, options: { title: "" } },
  { name: "SignAddress", component: SignAddress, options: { title: "" } },
  { name: "SignOccupatn", component: SignOccupatn, options: { title: "" } },
  { name: "SignPasscode", component: SignPasscode, options: { title: "" } },
 
  {
    name: "SignComplete",
    component: SignComplete,
    options: { title: "", headerLeft: () => null },
  },

  //PASSCODE RECOVERY
  { name: "PassRecStart", component: PassRecStart, options: { title: "" } },
  { name: "PassRecOtp", component: PassRecOtp, options: { title: "" } },
  { name: "PassRecIdType", component: PassRecIdType, options: { title: "" } },
  { name: "PassRecNewPin", component: PassRecNewPin, options: { title: "" } },
  { name: "PassRecSuccess", component: PassRecSuccess, options: { title: "" } },
];
