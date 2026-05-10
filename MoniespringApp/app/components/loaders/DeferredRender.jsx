// components/DeferredRender/DeferredRender.jsx
import React, { useEffect, useState } from "react";
import {
  View,
  ActivityIndicator,
  InteractionManager,
  StyleSheet,
  Platform,
} from "react-native";
import { Colors } from "../../constants/Colors";


/**
 * DeferredRender
 *
 * Props:
 * - children: React node to render after interactions
 * - fallback?: optional node to render while waiting (default: centered spinner)
 * - minVisibleMs?: minimum spinner visible time (default 300)
 * - runAfterInteractions?: boolean (default true) - if false, renders immediately
 * - fullScreen?: boolean (default true) - if true shows full-screen fallback, else inline
 * - spinnerColor?: string
 *
 * Usage: wrap content that should render AFTER interactions:
 * <DeferredRender><MyHeavyContent/></DeferredRender>
 */
export default function DeferredRender({
  children,
  fallback = null,
  minVisibleMs = 300,
  runAfterInteractions = true,
  fullScreen = true,
  spinnerColor,
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!runAfterInteractions) {
      setReady(true);
      return;
    }

    let mounted = true;
    let timeoutId = null;
    const mountTs = Date.now();

    try {
      const task = InteractionManager.runAfterInteractions(() => {
        if (!mounted) return;
        const elapsed = Date.now() - mountTs;
        const wait = Math.max(0, minVisibleMs - elapsed);
        timeoutId = setTimeout(() => {
          if (mounted) setReady(true);
        }, wait);
      });

      return () => {
        mounted = false;
        if (timeoutId) clearTimeout(timeoutId);
        try {
          if (task && typeof task.cancel === "function") task.cancel();
        } catch (_) {}
      };
    } catch {
      // If runAfterInteractions throws, still respect minVisibleMs
      const elapsed = Date.now() - mountTs;
      const wait = Math.max(0, minVisibleMs - elapsed);
      timeoutId = setTimeout(() => {
        if (mounted) setReady(true);
      }, wait);

      return () => {
        mounted = false;
        if (timeoutId) clearTimeout(timeoutId);
      };
    }
  }, [minVisibleMs, runAfterInteractions]);

  if (ready) return <>{children}</>;

 
  if (fallback) return fallback;

  const spinner = (
    <View style={fullScreen ? styles.fsLoaderWrap : styles.inlineLoaderWrap}>
      <ActivityIndicator
        size="large"
        color={spinnerColor || (Colors?.primary)}
      />
    </View>
  );

  return spinner;
}

const styles = StyleSheet.create({
  fsLoaderWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  inlineLoaderWrap: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
});
