import { Bungee_400Regular } from "@expo-google-fonts/bungee";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { PaperProvider } from "react-native-paper";
import { CartProvider } from "../src/context/CartContext";
import { CreatorProfileProvider } from "../src/context/CreatorProfileContext";
import { material3Theme } from "../src/theme/material3";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Bungee_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <PaperProvider theme={material3Theme}>
      <CartProvider>
        <CreatorProfileProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "fade_from_bottom",
            }}
          >
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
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
        </CreatorProfileProvider>
      </CartProvider>
    </PaperProvider>
  );
}
