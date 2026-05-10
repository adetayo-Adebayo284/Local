import React, { useRef } from "react";
import { BackHandler } from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import ThemedScrolled from "../../../themedui/ThemedScrolled";
import ThemedCard from "../../../themedui/ThemedCard";
import ThemedBtn from "../../../themedui/ThemedBtn";
import PaymentStatusHeader from "../../paymentpin/components/PaymentStatusHeader";
import PaymentStatusActions from "../../paymentpin/components/PaymentStatusActions";
import Spacer from "../../../themedui/Spacer";
import { GlobalStyles } from "../../../../constants/Colors";

import {
  UploadIc,
  ViewIc,
  UserAddIc,
} from "../../../icons/globalicons/ExtraIcons.jsx";

import { setCurrentTransaction } from "../../../../Redux/utils/TransactionSlice.jsx";

// CLEAR actions for each service
import { clearAirtime } from "../../../../screens/home/homeservice/airtime/redux/airtimeSlice.js";
import { clearMobileData } from "../../../../screens/home/homeservice/mobile_data/redux/mobileDataSlice.jsx";
import { clearRecomData } from "../../../../screens/home/homeservice/mobile_data/mobile_gift/redux/recomDataSlice.jsx";

const SERVICE_KEYS = ["airtime", "mobile_data", "betting"];

const SERVICE_SELECTORS = {
  airtime: (s) => s.airtime,
  mobile_data: (s) => s.mobile_data,
  betting: (s) => s.betting,
};

// keep recomData in SERVICE_CLEAR so we can clear it explicitly when needed
const SERVICE_CLEAR = {
  airtime: clearAirtime,
  mobile_data: clearMobileData,
  recomData: clearRecomData,
  // data: clearData,
  // betting: clearBetting,
};

const detectActiveService = (state) => {
  // Pick the service whose status isn't idle (simple heuristic)
  return SERVICE_KEYS.find((k) => {
    const svc = SERVICE_SELECTORS[k]?.(state);
    return svc && svc.status && svc.status !== "idle";
  });
};

const PaymentStatus = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  const hasPoppedRef = useRef(false);

  const airtime = useSelector((s) => s.airtime);
  const mobile_data = useSelector((s) => s.mobile_data);
  const betting = useSelector((s) => s.betting);

  const state = { airtime, mobile_data, betting };

  // 1) Which service is this?
  // prefer { type } (PaymentSummary) then { service } (legacy) then detect active, then fallback
  const incomingParam = route.params?.type ?? route.params?.service;
  const serviceKey =
    incomingParam || detectActiveService(state) || "mobile_data";

  // 2) Grab that slice
  const svc = SERVICE_SELECTORS[serviceKey]?.(state) || {};

  const {
    amount = 0,
    provider = "",
    status = "success", // "success" | "pending" | "failed"
    transactionType = "service", // "service" | "bank"
    usedSpring = 0,
    paidFromWallet = 0,
  } = svc;

  // Calculate what to show
  let displayAmount = amount;
  if (transactionType !== "bank") {
    // For services: amount paid = paidFromWallet (after Springcash deductions)
    displayAmount = paidFromWallet ?? amount;
  }

  // 3) Build actions by rules
  let actions = [];

  if (status === "success") {
    if (transactionType === "bank") {
      actions = [
        { id: "favourite", label: "Add Favourite", icon: <UserAddIc /> },
        { id: "view", label: "View Details", icon: <ViewIc /> },
        { id: "share", label: "Share Receipt", icon: <UploadIc /> },
      ];
    } else {
      // services like airtime/data/betting
      actions = [
        { id: "view", label: "View Details", icon: <ViewIc /> },
        { id: "share", label: "Share Receipt", icon: <UploadIc /> },
      ];
    }
  } else {
    // failed or pending
    actions = [{ id: "view", label: "View Details", icon: <ViewIc /> }];
  }

  // Attach onPress for each action
  actions = actions.map((a) => ({
    ...a,
    onPress: () => {
      if (a.id === "view") {
        const transactionPayload = {
          serviceKey,
          details: { ...svc },
        };

        // Save current transaction for details screen
        dispatch(setCurrentTransaction(transactionPayload));

        navigation.navigate("TransactionDetailsScrn");
      }
    },
  }));

  // 4) Unified clear function for this service
  const clearCurrentService = () => {
    // If the active service is mobile_data, also clear recomData slice to avoid stale recom state
    if (serviceKey === "mobile_data") {
      const clearMobile = SERVICE_CLEAR["mobile_data"];
      if (clearMobile) {
        setTimeout(() => dispatch(clearMobile()), 300);
      }
      const clearRecom = SERVICE_CLEAR["recomData"];
      if (clearRecom) {
        setTimeout(() => dispatch(clearRecom()), 300);
      }
      return;
    }

    // fallback single clear for other serviceKeys
    const clearAction = SERVICE_CLEAR[serviceKey];
    if (clearAction) {
      setTimeout(() => {
        dispatch(clearAction());
      }, 300);
    }
  };

  // 5) Handle back exits uniformly
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (!hasPoppedRef.current) {
          hasPoppedRef.current = true;
          clearCurrentService();
          navigation.pop(2);
        }
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );
      const removeListener = navigation.addListener("beforeRemove", (e) => {
        if (!hasPoppedRef.current) {
          e.preventDefault();
          hasPoppedRef.current = true;
          clearCurrentService();
          navigation.pop(2);
        }
      });

      return () => {
        backHandler.remove();
        removeListener();
        hasPoppedRef.current = false;
      };
    }, [navigation, dispatch, serviceKey])
  );

  return (
    <ThemedScrolled bgS>
      <ThemedCard style={GlobalStyles.containerExt}>
        <PaymentStatusHeader
          type={status}
          status={
            status === "success"
              ? "Top Up Success"
              : status === "pending"
              ? "Top Up Pending"
              : "Top Up Failed"
          }
          statusDesc={
            status === "success"
              ? `Your ${provider || serviceKey} top up was successful`
              : status === "pending"
              ? `Your ${provider || serviceKey} top up is processing`
              : `Your ${provider || serviceKey} top up could not be completed`
          }
          amount={displayAmount}
        />

        <Spacer height={10} />
        <PaymentStatusActions actions={actions} />
      </ThemedCard>

      <ThemedBtn
        paddingVertical={12}
        width="85%"
        title={"Complete"}
        style={GlobalStyles.fixedBtn}
        onPress={() => {
          if (!hasPoppedRef.current) {
            hasPoppedRef.current = true;
            clearCurrentService();
            navigation.pop(2);
          }
        }}
        fontSize={16}
      />
    </ThemedScrolled>
  );
};

export default PaymentStatus;
