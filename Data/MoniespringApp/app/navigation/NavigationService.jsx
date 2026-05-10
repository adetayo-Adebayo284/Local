
import { createNavigationContainerRef } from "@react-navigation/native";

export const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
  console.log(`Attempting navigation to ${name}...`);
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
    console.log(`Successfully navigated to ${name}.`);
  } else {
    console.warn(`Navigation not ready for navigating to ${name}. Skipping.`);
    console.trace();
  }
}

export function getCurrentRoute() {
  if (navigationRef.isReady()) {
    const route = navigationRef.getCurrentRoute()?.name;
   
    return route;
  } else {
    console.warn(
      "Navigation not ready for getting current route. Returning null."
    );
    console.trace();
  }
}

// navigation/NavigationService.js

export function resetRoot(routes = [{ name: "Tabs" }]) {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes,
    });
  } else {
    console.warn("Navigation not ready for resetRoot.");
    console.trace();
  }
}
