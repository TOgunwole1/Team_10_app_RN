import { requireNativeModule } from "expo-modules-core";

/**
 * Navigation destination type for native navbar
 */
export type NavigationDestination =
  | "library"
  | "profile"
  | "store"
  | "cart"
  | "help";

/**
 * Listener callback type for navigation events
 */
export type NavigationListener = (destination: NavigationDestination) => void;

/**
 * Native Navbar Module Interface
 * Provides native Material 3 BottomNavigationView for Android
 */
export interface NativeNavbarModule {
  /**
   * Navigate to a specific screen
   * @param destination - The screen to navigate to
   * @returns Promise<boolean> - true if navigation succeeded, false otherwise
   */
  navigateTo(destination: NavigationDestination): Promise<boolean>;

  /**
   * Add a listener for navigation events from native navbar
   * @param listener - Callback function to receive navigation events
   * @returns Function to remove the listener
   */
  addNavigationListener(listener: NavigationListener): () => void;

  /**
   * Send a message to the native module for debugging
   * @param message - Message to log
   */
  sendEvent(message: string): void;
}

const NativeNavbar = requireNativeModule<NativeNavbarModule>("NativeNavbar");

export default NativeNavbar;
