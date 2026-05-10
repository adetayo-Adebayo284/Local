import { useEffect } from "react";
import { BackHandler, View, StyleSheet } from "react-native";
import PassEntry from "../../../auth/login/PassEntry";
import ThemedView from "../../../components/themedui/ThemedView";
import Spacer from "../../../components/themedui/Spacer";
import { useUser } from "../../../context/user/usercontext/UserContext";
import ThemedScrolled from "../../../components/themedui/ThemedScrolled";

const AutoLock = () => {
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        BackHandler.exitApp();
        return true;
      }
    );

    return () => backHandler.remove();
  }, []);
  const { user } = useUser();

  return (
    <ThemedScrolled style={styles.container}>
      <Spacer height={40} />
      <PassEntry
        mode="unlock"
        identifier={user?.phone || user?.email}
        user={user}
      />
    </ThemedScrolled>
  );
};

export default AutoLock;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
