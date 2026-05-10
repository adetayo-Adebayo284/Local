import React, { createContext, useContext, useState, useCallback } from "react";

const EyeVisibilityContext = createContext(null);

export function EyeVisibilityProvider({ children, initialGlobal = true }) {
  const [globalVisible, setGlobalVisible] = useState(initialGlobal);
  const [map, setMap] = useState({}); // keyed visibilities, e.g. { balance: true }

  const setKeyVisible = useCallback((key, value) => {
    setMap((p) => ({ ...p, [key]: value }));
  }, []);

  const toggleKey = useCallback((key) => {
    setMap((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const toggleGlobal = useCallback(() => setGlobalVisible((v) => !v), []);
  const setGlobal = useCallback((v) => setGlobalVisible(v), []);

  // convenient accessor: if key provided and exists in map use it, otherwise fallback to global
  const isVisible = useCallback(
    (key) => {
      if (!key) return globalVisible;
      return map.hasOwnProperty(key) ? map[key] : globalVisible;
    },
    [globalVisible, map]
  );

  return (
    <EyeVisibilityContext.Provider
      value={{
        globalVisible,
        setGlobal,
        toggleGlobal,
        map,
        setKeyVisible,
        toggleKey,
        isVisible,
      }}
    >
      {children}
    </EyeVisibilityContext.Provider>
  );
}

export function useEyeVisibility() {
  const ctx = useContext(EyeVisibilityContext);
  if (!ctx)
    throw new Error("useVisibility must be used inside VisibilityProvider");
  return ctx;
}
