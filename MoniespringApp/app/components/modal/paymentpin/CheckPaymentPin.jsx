// hooks/usePaymentPin.js
import { useUser } from "../../../context/UserContext";
import { useNavigation } from "@react-navigation/native";

export default function CheckPaymentPin() {
  const { user } = useUser();
  const navigation = useNavigation();

  const hasPin = !!user?.userPaymentPin;

  const goToPinSetup = () => {
    navigation.navigate("PaymentPinSetup");
  };

  return { hasPin, goToPinSetup };
}
