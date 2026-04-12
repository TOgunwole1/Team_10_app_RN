import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text } from "react-native";
import { useAuth } from "../context/AuthContext";

WebBrowser.maybeCompleteAuthSession();

const extra = Constants.expoConfig?.extra || {};

export default function GoogleSignInButton({ onSuccess }) {
  const { signInWithGoogle } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: extra.googleWebClientId || process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: extra.googleIosClientId || process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: extra.googleAndroidClientId || process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type !== "success") return;
    const idToken = response.params?.id_token || response.authentication?.idToken;
    if (!idToken) return;
    (async () => {
      try {
        setSubmitting(true);
        const user = await signInWithGoogle(idToken);
        onSuccess?.(user);
      } catch (err) {
        Alert.alert("Sign in failed", err.message || "Unable to sign in with Google");
      } finally {
        setSubmitting(false);
      }
    })();
  }, [response, signInWithGoogle, onSuccess]);

  return (
    <Pressable
      style={({ pressed }) => [styles.button, (pressed || submitting) && styles.pressed]}
      onPress={() => promptAsync()}
      disabled={!request || submitting}
    >
      {submitting ? (
        <ActivityIndicator color="#0d1120" />
      ) : (
        <>
          <Ionicons name="logo-google" size={20} color="#0d1120" />
          <Text style={styles.text}>Continue with Google</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#ffffff",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#e3e6ef",
  },
  pressed: { opacity: 0.85 },
  text: { color: "#0d1120", fontSize: 15, fontWeight: "600" },
});
