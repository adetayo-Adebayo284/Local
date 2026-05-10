// useLoader.js
import { useState, useCallback } from "react";
export function useLoader(defaultMode = "ui") {
  const [loader, setLoader] = useState({
    visible: false,
    mode: defaultMode,
    showOverlay: false,
  });

  const showLoader = useCallback(
    (options = defaultMode, duration = null) => {
      let mode, showOverlay;

      if (typeof options === "string") {
        mode = options;
        showOverlay = false;
      } else if (typeof options === "object") {
        mode = options.mode || defaultMode;
        showOverlay = options.showOverlay ?? false;
      } else {
        mode = defaultMode;
        showOverlay = false;
      }

      setLoader({ visible: true, mode, showOverlay });

      if (duration) {
        setTimeout(() => {
          setLoader({ visible: false, mode, showOverlay });
        }, duration);
      }
    },
    [defaultMode]
  );

  const hideLoader = useCallback(() => {
    setLoader((prev) => ({ ...prev, visible: false }));
  }, []);

  const loaderProps = {
    visible: loader.visible,
    mode: loader.mode,
    showOverlay: loader.showOverlay,
    onClose: () => hideLoader(),
  };

  return { showLoader, hideLoader, loaderProps };
}
