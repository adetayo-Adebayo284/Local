// src/utils/authUtils.js
import React, { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { useUser } from "../../context/user/usercontext/UserContext";
import {
  canNavigate,
  unlockNavigation,
} from "../../utils/navigation/navigationLock";
/**
 * authUser - centralized auth helpers
 *
 * Usage: const { navigateAuthAware, renderIfAuth, ensureAuth, withAuth, isAuthenticated } = authUser();
 *
 * Note: This is a hook and must be used inside functional components.
 */
export const authUser = () => {
  const navigation = useNavigation();
  const { isAuthenticated } = useUser();

  /**
   * navigateAuthAware
   * - if not allowed to navigate (canNavigate false) -> noop
   * - if not authenticated -> navigate to fallback (default: "Login")
   * - if authenticated -> navigate to authScreen with params
   */
  const navigateAuthAware = (
    authScreen,
    fallback = "Login",
    params = {},
    { unlockDelay = 300, skipUnlock = false } = {}
  ) => {
    if (!canNavigate()) return;
    if (!isAuthenticated) {
      navigation.navigate(fallback);
    } else {
      navigation.navigate(authScreen, params);
    }
    if (!skipUnlock) setTimeout(() => unlockNavigation(), unlockDelay);
  };

  /**
   * ensureAuth
   * - onAuthed: function to run if authenticated (can return value / promise)
   * - onNotAuthed: optional function (if provided, will be called instead of navigation)
   * - fallback: route name if not authed and onNotAuthed not provided
   */
  const ensureAuth = async ({
    onAuthed,
    onNotAuthed,
    fallback = "Login",
    params = {},
  }) => {
    if (isAuthenticated) {
      if (typeof onAuthed === "function") return await onAuthed();
      return true;
    } else {
      if (typeof onNotAuthed === "function") {
        return onNotAuthed();
      }
      // default behavior: navigate to fallback
      if (canNavigate()) navigation.navigate(fallback, params);
      return false;
    }
  };

  /**
   * renderIfAuth
   * - jsxOrFactory: either JSX or a function that returns JSX (useful if you want lazy creation)
   * - fallback: JSX to render when not authenticated (default null -> removes component)
   *
   * Example:
   *   { renderIfAuth(<BalanceBox />) }
   *   { renderIfAuth(() => <HeavyComponent />, <Placeholder/>) }
   */
  const renderIfAuth = (jsxOrFactory, fallback = null) => {
    if (isAuthenticated) {
      return typeof jsxOrFactory === "function" ? jsxOrFactory() : jsxOrFactory;
    }
    return fallback;
  };

  /**
   * withAuth HOC
   * Options:
   *  - remove: if true, will return null when not authed
   *  - fallback: component to render when not authed
   *  - navigateOnMount: route name to navigate to when not authed (side-effect)
   *
   * Usage:
   *  export default withAuth(MyComponent, { remove: true });
   */
  const withAuth = (WrappedComponent, options = {}) => {
    const {
      remove = false,
      fallback: Fallback = null,
      navigateOnMount = null,
    } = options;

    return (props) => {
      useEffect(() => {
        if (!isAuthenticated && navigateOnMount && canNavigate()) {
          navigation.navigate(navigateOnMount);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [isAuthenticated]);

      if (isAuthenticated) return <WrappedComponent {...props} />;
      if (remove) return null;
      if (Fallback) return <Fallback {...props} />;
      return null;
    };
  };

  return {
    isAuthenticated,
    navigateAuthAware,
    ensureAuth,
    renderIfAuth,
    withAuth,
  };
};



