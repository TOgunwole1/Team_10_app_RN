import { Ionicons } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
a import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

WebBrowser.maybeCompleteAuthSession();

function GoogleLoginSetupMissing({ router }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Ionicons name="alert-circle-outline" size={30} color="#f6f8ff" />
          <Text style={styles.title}>Google sign-in</Text>
          <Text style={styles.subtitle}>
            Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID to .env to enable Google login
            on web.
          </Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Back to login</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function GoogleLoginRoute() {
  const router = useRouter();
  const { role = "Customer" } = useLocalSearchParams();
  const [status, setStatus] = useState("Starting Google sign-in...");

  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  console.log("Google Login Debug Info:");
  console.log("Web Client ID:", webClientId ? "✓ Set" : "✗ Missing");
  console.log(
    "Android Client ID:",
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ? "✓ Set" : "✗ Missing",
  );
  console.log(
    "iOS Client ID:",
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ? "✓ Set" : "✗ Missing",
  );

  if (!webClientId) {
    return <GoogleLoginSetupMissing router={router} />;
  }

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    webClientId,
    scopes: ["profile", "email"],
  });

  useEffect(() => {
    if (request) {
      console.log("Starting Google OAuth flow...");
      console.log("Request object:", request ? "✓ Ready" : "✗ Not ready");
      promptAsync()
        .then((result) => {
          console.log("OAuth prompt result:", result?.type);
        })
        .catch((error) => {
          console.error("Google sign-in error:", error);
          setStatus(
            `Unable to start Google sign-in: ${error?.message || "Unknown error"}`,
          );
        });
    }
  }, [request, promptAsync]);

  useEffect(() => {
    const finishGoogleSignIn = async () => {
      if (!response) {
        return;
      }

      console.log("Google response type:", response.type);
      console.log("Google response:", JSON.stringify(response, null, 2));

      if (response.type !== "success") {
        const errorMsg = response.error?.message || "User cancelled sign-in";
        console.error("Google sign-in failed:", errorMsg);
        setStatus(`Google sign-in was cancelled: ${errorMsg}`);
        return;
      }

      try {
        const accessToken = response.authentication?.accessToken;
        console.log("Access token received:", !!accessToken);

        if (!accessToken) {
          throw new Error("Missing Google access token");
        }

        const userInfoResponse = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );

        console.log("User info response status:", userInfoResponse.status);

        if (!userInfoResponse.ok) {
          const errorText = await userInfoResponse.text();
          console.error("User info fetch failed:", errorText);
          throw new Error(
            `Failed to fetch Google profile: ${userInfoResponse.status}`,
          );
        }

        const userInfo = await userInfoResponse.json();
        console.log("User info:", userInfo);
        router.replace({ pathname: "/home", params: { role } });
      } catch (error) {
        console.error("Google sign-in error:", error);
        setStatus(
          `Google sign-in failed: ${error?.message || "Unknown error"}`,
        );
      }
    };

    finishGoogleSignIn();
  }, [response, role, router]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Ionicons name="logo-google" size={30} color="#f6f8ff" />
          <Text style={styles.title}>Google sign-in</Text>
          <Text style={styles.subtitle}>{status}</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Back to login</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0f1117",
  },
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    borderWidth: 1,
    gap: 14,
    maxWidth: 360,
    padding: 24,
    width: "100%",
  },
  title: {
    color: "#f6f8ff",
    fontSize: 20,
    fontWeight: "800",
  },
  subtitle: {
    color: "#cbd4f1",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "#1D61E7",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "800",
  },
});
