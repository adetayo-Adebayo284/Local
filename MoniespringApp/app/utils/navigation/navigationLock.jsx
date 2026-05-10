let isNavigating = false;

export const canNavigate = () => {
  if (isNavigating) return false;
  isNavigating = true;
  return true;
};

export const unlockNavigation = () => {
  isNavigating = false;
};
