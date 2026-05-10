
import { StyleSheet } from "react-native";
import React, {useEffect} from "react";
import PassEntry from "../../login/PassEntry";
import ThemedView from "../../../components/themedui/ThemedView";
import Spacer from "../../../components/themedui/Spacer";
import { useUser } from "../../../context/UserContext";
import HeaderlogoTitle from "../../../components/header/HeaderlogoTitle";

const VerifyLoginPass = () => {
  const { user } = useUser();

  return (
    <>
      <ThemedView style={[styles.container]}>
        <Spacer />
        <ThemedView style={[styles.containers]}>
          <HeaderlogoTitle title="Verify Login Passcode" style={{}} />
        </ThemedView>

        <PassEntry
          mode="unlock"
          identifier={user?.phone || user?.email}
          user={user}
          hideHeader={true}
          hideForgotLink={true}
          hidePassLabel={true}
          passLabelText="Please Enter Your Login Passcode"
          enableLockout={false}
          navigateTo="PaymentPinSetup"
          disableBiometric={true}
          singleErrorBtn={true}
          customKeypadVisible={true}
        />
      </ThemedView>
    </>
  );
};

export default VerifyLoginPass;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containers: {
    paddingHorizontal: 20,
  },
});
