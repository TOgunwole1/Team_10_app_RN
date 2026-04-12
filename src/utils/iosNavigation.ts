import type { Router } from "expo-router";
import { Platform } from "react-native";

const isIOS = Platform.OS === "ios";

/**
 * iOS-aware navigation helper
 * On iOS, uses `replace()` for tab navigation to prevent stack buildup
 * On Android, uses standard `push()` navigation
 */
export const navigateTo = (
  router: Router,
  pathname: string,
  params?: Record<string, any>,
  isTab: boolean = true,
) => {
  if (isIOS && isTab) {
    // For tab navigation on iOS, use replace to avoid stack buildup
    router.replace({
      pathname,
      params,
    });
  } else {
    // For Android or detail screens, use standard push
    router.push({
      pathname,
      params,
    });
  }
};

/**
 * Navigate with platform-specific optimization
 * Automatically detects if it's tab navigation based on path patterns
 */
export const smartNavigate = (
  router: Router,
  pathname: string,
  params?: Record<string, any>,
) => {
  // Tab navigation paths that should use replace on iOS
  const tabPaths = [
    "/home",
    "/library",
    "/profile",
    "/help",
    "/creator",
    "/creator/library",
    "/creator/profile",
    "/admin/dashboard",
    "/admin/products",
    "/admin/users",
    "/admin/settings",
  ];

  const isTabNavigation = tabPaths.includes(pathname);
  navigateTo(router, pathname, params, isTabNavigation);
};

/**
 * Get animation options for iOS vs Android
 */
export const getAnimationOptions = () => {
  return {
    animation: isIOS ? "slide_from_right" : "fade_from_bottom",
    gestureEnabled: isIOS,
    gestureDirection: "horizontal" as const,
  };
};

/**
 * Get screen options optimized for iOS
 */
export const getIOSOptimizedScreenOptions = () => {
  return {
    headerShown: false,
    ...getAnimationOptions(),
    cardStyle: {
      backgroundColor: "#0d1120",
    },
    statusBarHidden: false,
    statusBarStyle: isIOS ? ("light" as const) : ("dark" as const),
  };
};
