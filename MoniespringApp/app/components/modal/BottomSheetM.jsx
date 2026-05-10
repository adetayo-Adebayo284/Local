import React, {
  forwardRef,
  useRef,
  useImperativeHandle,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  useBottomSheetSpringConfigs,
} from "@gorhom/bottom-sheet";
import { BackHandler, Platform, StatusBar } from "react-native";
import { useThemeColors } from "../../context/useThemeColors";

const BottomSheetM = forwardRef(({ children, snapPoints = ["30%"] }, ref) => {
  const theme = useThemeColors();
  const sheetRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const finalSnapPoints = useMemo(() => snapPoints, [snapPoints]);

  const animationConfigs = useBottomSheetSpringConfigs({
    damping: 25,
    overshootClamping: false,
    restDisplacementThreshold: 0.1,
    restSpeedThreshold: 0.1,
    stiffness: 200,
  });

  const renderBackdrop = (props) => (
    <BottomSheetBackdrop
      {...props}
      disappearsOnIndex={-1}
      appearsOnIndex={1}
      pressBehavior="close"
      opacity={0.4}
    />
  );

  const handleSheetChange = (index) => {
    if (index === -1) {
      setIsOpen(false);
    }
  };

  useImperativeHandle(ref, () => ({
    open: () => {
      sheetRef.current?.present();
      setIsOpen(true);
    },
    close: () => {
      sheetRef.current?.dismiss();
    },
  }));

  useEffect(() => {
    if (!isOpen) return;

    const handleBack = () => {
      sheetRef.current?.dismiss();
      return true;
    };

    const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => sub.remove(); // Clean up when sheet closes
  }, [isOpen]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={finalSnapPoints}
      enablePanDownToClose
      onChange={handleSheetChange}
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: theme.bgSecondary,
        borderRadius: 16,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.gray,
        width: 30,
        height: 3,
      }}
      topInset={Platform.OS === "android" ? StatusBar.currentHeight : 44}
    >
      {/* REMOVED the maxHeight container */}
      {children}
    </BottomSheetModal>
  );
});

export default BottomSheetM;
