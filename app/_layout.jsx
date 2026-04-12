import { Bungee_400Regular } from "@expo-google-fonts/bungee";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { PaperProvider } from "react-native-paper";
import * as Sentry from "sentry-expo";
import BackButton from "../src/components/BackButton";
import { AuthProvider } from "../src/context/AuthContext";
import { CartProvider } from "../src/context/CartContext";
import { CreatorProfileProvider } from "../src/context/CreatorProfileContext";
import { material3Theme } from "../src/theme/material3";

SplashScreen.preventAutoHideAsync();

// Sentry is a no-op when EXPO_PUBLIC_SENTRY_DSN is unset.
if (process.env.EXPO_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    enableInExpoDevelopment: false,
    debug: __DEV__,
  });
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Bungee_400Regular,
  });

  // Single QueryClient instance per app session.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 2,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const isIOS = Platform.OS === "ios";
  const isAndroid = Platform.OS === "android";

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
    <AuthProvider>
    <PaperProvider theme={material3Theme}>
      <CartProvider>
        <CreatorProfileProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              animationEnabled: true,
              animation: isIOS ? "slide_from_right" : "fade_from_bottom",
              gestureEnabled: isIOS,
              gestureDirection: "horizontal",
              cardStyle: {
                backgroundColor: "#0d1120",
              },
              statusBarHidden: false,
            }}
          >
            <Stack.Screen
              name="login"
              options={{
                animationTypeForReplace: "push",
              }}
            />
            <Stack.Screen
              name="signup"
              options={{
                animationTypeForReplace: "push",
              }}
            />
            <Stack.Screen name="home" />
            <Stack.Screen name="library" />
            <Stack.Screen name="game-description" />
            <Stack.Screen name="cart" />
            <Stack.Screen name="checkout" />
            <Stack.Screen name="help" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="admin/dashboard" />
            <Stack.Screen name="admin/reports" />
            <Stack.Screen name="admin/products" />
            <Stack.Screen name="admin/product-description" />
            <Stack.Screen name="admin/users" />
            <Stack.Screen name="admin/settings" />
            <Stack.Screen name="creator" />
            <Stack.Screen name="creator/profile" />
            <Stack.Screen name="edit-profile" />
            <Stack.Screen name="creator/library" />
            <Stack.Screen name="analytics" />
            <Stack.Screen name="creator/new-listing/step1" />
            <Stack.Screen name="creator/new-listing/step2" />
            <Stack.Screen name="creator/new-listing/step3" />
            <Stack.Screen name="creator/new-listing/step4" />
            <Stack.Screen name="index" />
          </Stack>
          <BackButton />
        </CreatorProfileProvider>
      </CartProvider>
    </PaperProvider>
    </AuthProvider>
    </QueryClientProvider>
  );
}
