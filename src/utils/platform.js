import { Platform } from "react-native";

// The web build should look like the iOS app, so web uses the iOS styling
// branches (glass nav bar, blur buttons, iOS icon images, tab navigation).
export const usesIOSLook = Platform.OS === "ios" || Platform.OS === "web";

// SF Symbols (expo-symbols SymbolView) only render on Apple platforms.
// On web, components fall back to the bundled PNG/SVG icons or Material icons.
export const hasNativeSFSymbols = Platform.OS === "ios";
