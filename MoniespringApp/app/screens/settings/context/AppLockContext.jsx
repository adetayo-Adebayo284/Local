import React, { createContext, useEffect, useState, useRef } from "react";
import { AppState, View, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useUser } from "../../../context/user/usercontext/UserContext";

export const AppLockContext = createContext();

export const AppLockProvider = ({
  children,
  navRef,
  onInitialCheckComplete,
}) => {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [shouldLock, setShouldLock] = useState(false);
  const [isLocking, setIsLocking] = useState(false); // 🔹 overlay blocker state
  const appState = useRef(AppState.currentState);
  const initialCheckDone = useRef(false);

  // Navigate helper
  const pushAutoLock = async () => {
    try {
      setIsLocking(true);

      const tryNavigate = () => {
        const cur = navRef?.current;
        if (!cur || !cur.isReady?.()) return false;
        const currentRoute = cur.getCurrentRoute?.()?.name;
        if (currentRoute === "AutoLock") {
          setIsLocking(false);
          return true;
        }
        cur.navigate("AutoLock");
        setIsLocking(false);
        return true;
      };

      if (!tryNavigate()) {
        let tries = 0;
        const id = setInterval(() => {
          tries += 1;
          if (tryNavigate() || tries >= 6) {
            clearInterval(id);
            setIsLocking(false);
          }
        }, 150);
      }
    } catch (e) {
      console.warn("pushAutoLock error:", e.message);
      setIsLocking(false);
    }
  };

  // Check on mount/login
  useEffect(() => {
    let mounted = true;
    const checkLockState = async () => {
      if (!mounted) return;
      setLoading(true);

      if (!user?.$id) {
        setShouldLock(false);
        setLoading(false);
        if (!initialCheckDone.current) {
          initialCheckDone.current = true;
          onInitialCheckComplete?.();
        }
        return;
      }

      const currentRoute = navRef?.current?.getCurrentRoute?.()?.name;
      if (["Login", "PassEntry"].includes(currentRoute)) {
        setShouldLock(false);
        setLoading(false);
        if (!initialCheckDone.current) {
          initialCheckDone.current = true;
          onInitialCheckComplete?.();
        }
        return;
      }

      const lockKey = `autolock_opt_${user.$id}`;
      const lockOption = await AsyncStorage.getItem(lockKey);

      if (lockOption === "everytime") {
        setShouldLock(true);
        await pushAutoLock();
      } else if (lockOption === "30min") {
        const lastStr = await AsyncStorage.getItem("last_bg_time");
        if (lastStr) {
          const diff = Date.now() - parseInt(lastStr, 10);
          if (diff >= 30 * 60 * 1000) {
            setShouldLock(true);
            await pushAutoLock();
          }
        }
      }

      setLoading(false);
      if (!initialCheckDone.current) {
        initialCheckDone.current = true;
        onInitialCheckComplete?.();
      }
    };

    checkLockState();
    return () => {
      mounted = false;
    };
  }, [user, navRef]);

  // Foreground/background tracking
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextState) => {
        if (
          appState.current.match(/active|inactive/) &&
          nextState === "background"
        ) {
          await AsyncStorage.setItem("last_bg_time", `${Date.now()}`);
        }

        if (
          appState.current.match(/inactive|background/) &&
          nextState === "active" &&
          user?.$id
        ) {
          const lockKey = `autolock_opt_${user.$id}`;
          const lockOption = await AsyncStorage.getItem(lockKey);
          const currentRoute = navRef?.current?.getCurrentRoute?.()?.name;

          if (lockOption === "everytime" && currentRoute !== "AutoLock") {
            pushAutoLock();
            setShouldLock(true);
          } else if (lockOption === "30min") {
            const lastStr = await AsyncStorage.getItem("last_bg_time");
            if (lastStr) {
              const diff = Date.now() - parseInt(lastStr, 10);
              if (diff >= 30 * 60 * 1000 && currentRoute !== "AutoLock") {
                pushAutoLock();
                setShouldLock(true);
              }
            }
          }
        }

        appState.current = nextState;
      }
    );

    return () => subscription.remove();
  }, [user, navRef]);

  return (
    <AppLockContext.Provider value={{ loading, shouldLock, setShouldLock }}>
      {children}
      {isLocking && <View style={styles.blocker} pointerEvents="auto" />}
    </AppLockContext.Provider>
  );
};

const styles = StyleSheet.create({
  blocker: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    zIndex: 1000,
  },
});

export const useAppLockStatus = () => React.useContext(AppLockContext);
