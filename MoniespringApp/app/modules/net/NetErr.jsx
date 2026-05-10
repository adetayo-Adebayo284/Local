import React, { useState, useContext } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedText from "../../components/themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import Spacer from "../../components/themedui/Spacer";
import LottieView from "lottie-react-native";
import MainLoader from "../../components/loaders/MainLoader";
import { NetworkContext } from "../../context/network/NetworkProvider";

const NetErr = ({ onRetry }) => {
  const [loading, setLoading] = useState(false);
  const { isConnected } = useContext(NetworkContext);

  const handleRetry = async () => {
    setLoading(true);
    await onRetry?.();
    setLoading(false);
  };

  return (
    <>
      <View style={styles.netCont}>
        <View style={styles.lottieWrapper}>
          <LottieView
            source={require("../../../assets/animations/network.json")}
            autoPlay
            loop
            style={styles.lottie}
          />
        </View>
        <ThemedText style={styles.netHead}>Oops!</ThemedText>
        <Spacer height={15} />
        <ThemedText style={styles.netDesc}>
          It seems there is something wrong with your internet connection.
          Please connect to the internet and start MONIESPRING again.
        </ThemedText>
        <Spacer height={25} />
        <ThemedBtn
          title={"RETRY"}
          type="outline"
          onPress={handleRetry}
          width="50%"
          disabled={loading}
        />
      </View>
      {loading && <MainLoader visible={true} preventBackGesture />}
    </>
  );
};

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  netCont: {
    padding: width < 360 ? 20 : 30,
    alignItems: "center",
    width: "100%",
  },
  netHead: {
    fontSize: FontSizes.lg,
    fontFamily: "Poppins-Bold",
  },
  netDesc: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.md,
    textAlign: "center",
    lineHeight: width < 360 ? 20 : 24,
  },
  lottieWrapper: {
    width: 100,
    height: 100,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  lottie: {
    width: 120,
    height: 120,
  },
});

export default NetErr;
