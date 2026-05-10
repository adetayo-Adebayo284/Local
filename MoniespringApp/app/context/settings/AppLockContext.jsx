import React, { createContext, useEffect, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";
import { useUser } from "../UserContext";

export const AppLockContext = createContext();

export const AppLockProvider = ({ children, navRef }) => {
  const appState = useRef(AppState.currentState);
  const { user } = useUser();
  const hasRunInitialCheck = useRef(false);

  // ───────────── AppState (background → active) lock ─────────────
  useEffect(() => {
    const sub = AppState.addEventListener("change", async (nextState) => {
      if (!user) {
        appState.current = nextState;
        return;
      }

      const lockKey = `autolock_opt_${user.$id}`;
      const lockOption = await AsyncStorage.getItem(lockKey);
      const now = Date.now();

      const currentRoute = navRef.current?.getCurrentRoute()?.name;

      // Store background timestamp
      if (
        appState.current.match(/active|inactive/) &&
        nextState === "background"
      ) {
        await AsyncStorage.setItem("last_bg_time", now.toString());
      }

      // Trigger lock ONLY on return from true background
      if (appState.current === "background" && nextState === "active") {
        if (lockOption === "everytime") {
          if (currentRoute !== "AutoLock") {
            navRef.current?.navigate("AutoLock");
          }
        } else if (lockOption === "30min") {
          const lastStr = await AsyncStorage.getItem("last_bg_time");
          if (lastStr) {
            const diff = now - parseInt(lastStr, 10);

            if (diff >= 30 * 60 * 1000 && currentRoute !== "AutoLock") {
              navRef.current?.navigate("AutoLock");
            }
          }
        }
      }

      appState.current = nextState;
    });

    return () => sub.remove();
  }, [user]);

  // ───────────── Initial Lock on app load (only once) ─────────────
  useEffect(() => {
    const checkInitialLock = async () => {
      if (hasRunInitialCheck.current || !user) return;

      const justLoggedIn = await AsyncStorage.getItem("has_just_logged_in");
      if (justLoggedIn === "true") {
        await AsyncStorage.removeItem("has_just_logged_in");
        hasRunInitialCheck.current = true;
        return;
      }

      const lockKey = `autolock_opt_${user.$id}`;
      const lockOption = await AsyncStorage.getItem(lockKey);
      const now = Date.now();
      const currentRoute = navRef.current?.getCurrentRoute()?.name;

      if (lockOption === "everytime" && currentRoute !== "AutoLock") {
        navRef.current?.navigate("AutoLock");
      } else if (lockOption === "30min") {
        const lastStr = await AsyncStorage.getItem("last_bg_time");
        if (lastStr) {
          const diff = now - parseInt(lastStr, 10);

          if (diff >= 30 * 60 * 1000 && currentRoute !== "AutoLock") {
            navRef.current?.navigate("AutoLock");
          }
        }
      }

      hasRunInitialCheck.current = true;
    };

    checkInitialLock();
  }, [user]);

  return (
    <AppLockContext.Provider value={{}}>{children}</AppLockContext.Provider>
  );
};
