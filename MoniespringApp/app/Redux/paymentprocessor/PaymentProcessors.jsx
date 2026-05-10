import { processAirtimePayment } from "../../screens/home/homeservice/airtime/payment/AirtimePayment";
import { processMobileDataPayment } from "../../screens/home/homeservice/mobile_data/payment/MobileDataPayment";
import { getSpringcashCredit } from "../../screens/springasset/payment/SpringcashPayment";

export const paymentProcessors = {
  airtime: processAirtimePayment,
  springcash: getSpringcashCredit,
  mobile_data: processMobileDataPayment,
};
