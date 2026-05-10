import { useEffect } from "react";
import { BackHandler, View, StyleSheet } from "react-native";
import PassEntry from "../../login/PassEntry";
import ThemedView from "../../../components/themedui/ThemedView";
import Spacer from "../../../components/themedui/Spacer";
import { useUser } from "../../../context/UserContext";

const AutoLock = () => {
  useEffect(() => {
    console.log("[AutoLock] Mounted");
    return () => console.log("[AutoLock] Unmounted");
  }, []);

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
    <ThemedView style={styles.container}>
      <Spacer height={40} />
      <PassEntry
        mode="unlock"
        identifier={user?.phone || user?.email}
        user={user}
      />
    </ThemedView>
  );
};

export default AutoLock;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
