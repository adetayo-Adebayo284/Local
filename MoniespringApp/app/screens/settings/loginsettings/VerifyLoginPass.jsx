import { StyleSheet } from "react-native";
import React from "react";
import PassEntry from "../../../auth/login/PassEntry";
import ThemedView from "../../../components/themedui/ThemedView";
import Spacer from "../../../components/themedui/Spacer";
import { useUser } from "../../../context/user/usercontext/UserContext";
import HeaderlogoTitle from "../../../components/header/HeaderlogoTitle";

const VerifyLoginPass = ({ navigation, route }) => {
  const { user } = useUser();

  const navigateTo = route?.params?.navigateTo;
  const replaceOnSuccess = route?.params?.replaceOnSuccess; 
  const onSuccess = route?.params?.onSuccess;

  if (!navigateTo && !onSuccess) {
    console.error(
      "Either navigateTo or onSuccess must be provided for VerifyLoginPass"
    );
    return null;
  }

  return (
    <ThemedView style={styles.container}>
      <Spacer />
      <ThemedView style={styles.containers}>
        <HeaderlogoTitle title="Verify Login Passcode" />
      </ThemedView>

      <PassEntry
        mode="unlock"
        showSwitchAcnt={false}
        identifier={user?.phone || user?.email}
        user={user}
        hideHeader
        hideForgotLink
        hidePassLabel
        passLabelText="Please Enter Your Login Passcode"
        enableLockout={false}
        disableBiometric
        singleErrorBtn
        customKeypadVisible
        navigation={navigation}
        navigateTo={navigateTo}
        replaceOnSuccess={replaceOnSuccess} 
        onSuccess={onSuccess}
      />
    </ThemedView>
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
