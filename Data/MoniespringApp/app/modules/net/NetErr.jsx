import React, { useContext, useState } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { NetworkContext } from "../../context/network/NetworkProvider";
import { useNavigation } from "@react-navigation/native";
import ThemedBtn from "../../components/themedui/ThemedBtn";
import ThemedText from "../../components/themedui/ThemedText";
import FontSizes from "../../constants/FontSize";
import Spacer from "../../components/themedui/Spacer";
import LottieView from "lottie-react-native";

const NetErr = ({ onRetry }) => {
  const { isConnected } = useContext(NetworkContext);
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  if (isConnected) return null;

  const showLoader = (dbg = false) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleRetry = async () => {
    setLoading(true);
    showLoader();
    await onRetry?.();
    hideLoader();
    setLoading(false);
  };

  return (
    <View style={styles.netCont}>
      <View style={styles.lottieWrapper}>
        <LottieView
          source={require("../../../assets/animations/netErr.json")}
          autoPlay
          style={styles.lottie}
          loop={false}
        />
      </View>
      <ThemedText style={styles.netHead}>Oops!</ThemedText>
      <Spacer height={15} />
      <ThemedText style={styles.netDesc}>
        It seems there is something wrong with your internet connection. Please
        connect to the internet and start MONIESPRING again.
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
    fontFamily: "Poppins-Medium",
  },
  netDesc: {
    fontFamily: "Poppins-Regular",
    fontSize: FontSizes.md,
    textAlign: "center",
    lineHeight: width < 360 ? 20 : 24,
  },
  lottieWrapper: {
    width: 150,
    height: 150,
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
