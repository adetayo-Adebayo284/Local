import React, { useMemo } from "react";

import useSessionWatcher from "../hooks/useSessionWatcher";

import { createSessionInvalidationHandler } from "../lib/sessionHandlers";

import { useUser } from "../../../context/user/usercontext/UserContext";

/**
 * SessionWatcherMount
 * - Mount this in your authenticated root (AppStartupWrapper when navVisible and user exists)
 * - If your useUser() exposes a zero-arg logout(), it will be used automatically.
 *
 * Props:
 * - logoutFn (optional): provide if your useUser().logout is not available as zero-arg.
 * - pollInterval (optional)
 */

export default function SessionWatcherMount({
  logoutFn = null,
  pollInterval = 5000,
}) {
  const userContext = useUser ? useUser() : null;
  const user = userContext?.user || null;
  const contextLogout = userContext?.logout || null;

  const userDocId = user?.usersDocId || user?.$id || null;
  const currentSessionId = user?.sessionId || null;

  const chosenLogout = logoutFn || contextLogout || null;

  const onInvalidated = useMemo(
    () =>
      createSessionInvalidationHandler({
        logoutFn: chosenLogout,
        showAlert: true,
        splashRoute: { name: "SplashScreen", params: { nextRoute: "Tabs" } },
      }),
    [chosenLogout]
  );

  useSessionWatcher({
    userDocId,
    currentSessionId,
    onSessionInvalidated: onInvalidated,
    pollInterval,
  });

  return null;
}
