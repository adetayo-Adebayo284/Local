let _showFn = null;
let _hideFn = null;

export function setShowSessionModal(fn) {
  _showFn = fn;
}

export function setHideSessionModal(fn) {
  _hideFn = fn;
}

/** showSessionModal(data) - show modal with data object */
export function showSessionModal(data) {
  if (typeof _showFn === "function") {
    _showFn(data);
  } else {
    console.warn("[SessionModalController] show: modal not ready");
  }
}

/** hideSessionModal() - hide modal */
export function hideSessionModal() {
  if (typeof _hideFn === "function") {
    _hideFn();
  } else {
    console.warn("[SessionModalController] hide: modal not ready");
  }
}
