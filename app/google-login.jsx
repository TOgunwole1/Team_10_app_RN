import { Ionicons } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState } from "react";
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

WebBrowser.maybeCompleteAuthSession();

const ROLE_OPTIONS = ["Admin", "Creator", "Customer"];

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
  const [selectedRole, setSelectedRole] = useState("");
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [status, setStatus] = useState("Select your role to continue");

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
    if (request && selectedRole) {
      console.log("Starting Google OAuth flow for role:", selectedRole);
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
  }, [request, promptAsync, selectedRole]);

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
        router.replace({ pathname: "/home", params: { role: selectedRole } });
      } catch (error) {
        console.error("Google sign-in error:", error);
        setStatus(
          `Google sign-in failed: ${error?.message || "Unknown error"}`,
        );
      }
    };

    finishGoogleSignIn();
  }, [response, selectedRole, router]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Ionicons name="logo-google" size={30} color="#f6f8ff" />
          <Text style={styles.title}>Google Sign-In</Text>

          {/* Role Selection */}
          <View style={styles.roleSection}>
            <Text style={styles.roleLabel}>Select your role:</Text>
            <Pressable
              style={styles.roleButton}
              onPress={() => setRoleModalOpen(true)}
            >
              <Text
                style={[
                  styles.roleButtonText,
                  !selectedRole && styles.rolePlaceholder,
                ]}
              >
                {selectedRole || "Choose a role"}
              </Text>
              <Ionicons
                name={roleModalOpen ? "chevron-up" : "chevron-down"}
                size={18}
                color="#93a4c4"
              />
            </Pressable>

            <Modal
              transparent
              visible={roleModalOpen}
              animationType="fade"
              onRequestClose={() => setRoleModalOpen(false)}
            >
              <Pressable
                style={styles.modalBackdrop}
                onPress={() => setRoleModalOpen(false)}
              >
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Select Role</Text>
                  {ROLE_OPTIONS.map((option) => (
                    <Pressable
                      key={option}
                      style={[
                        styles.roleOption,
                        selectedRole === option && styles.roleOptionActive,
                      ]}
                      onPress={() => {
                        setSelectedRole(option);
                        setRoleModalOpen(false);
                        setStatus("Starting Google sign-in...");
                      }}
                    >
                      <Text
                        style={[
                          styles.roleOptionText,
                          selectedRole === option &&
                            styles.roleOptionTextActive,
                        ]}
                      >
                        {option}
                      </Text>
                      {selectedRole === option && (
                        <Ionicons name="checkmark" size={20} color="#7b53ff" />
                      )}
                    </Pressable>
                  ))}
                </View>
              </Pressable>
            </Modal>
          </View>

          <Text style={styles.subtitle}>{status}</Text>

          {/* Google Sign-In Button */}
          <Pressable
            style={[
              styles.googleButton,
              !selectedRole && styles.googleButtonDisabled,
            ]}
            onPress={() => promptAsync()}
            disabled={!selectedRole}
          >
            <Ionicons name="logo-google" color="#fff" size={18} />
            <Text style={styles.googleButtonText}>Sign in with Google</Text>
          </Pressable>

          {/* Back Button */}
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
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  roleSection: {
    width: "100%",
    gap: 8,
  },
  roleLabel: {
    color: "#cbd4f1",
    fontSize: 13,
    fontWeight: "600",
  },
  roleButton: {
    backgroundColor: "#2a2f40",
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  roleButtonText: {
    color: "#cbd4f1",
    fontSize: 14,
    fontWeight: "500",
  },
  rolePlaceholder: {
    color: "#7f8ba3",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#1a1f2e",
    borderRadius: 16,
    padding: 16,
    width: "80%",
    maxWidth: 300,
    gap: 8,
  },
  modalTitle: {
    color: "#f6f8ff",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  roleOption: {
    backgroundColor: "#2a2f40",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  roleOptionActive: {
    backgroundColor: "#7b53ff",
    borderColor: "#7b53ff",
    borderWidth: 1,
  },
  roleOptionText: {
    color: "#cbd4f1",
    fontSize: 14,
    fontWeight: "600",
  },
  roleOptionTextActive: {
    color: "#fff",
  },
  googleButton: {
    backgroundColor: "#1D61E7",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
  },
  googleButtonDisabled: {
    backgroundColor: "#4a5568",
    opacity: 0.6,
  },
  googleButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
  backButton: {
    backgroundColor: "transparent",
    borderColor: "#1D61E7",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  backButtonText: {
    color: "#1D61E7",
    fontWeight: "800",
    fontSize: 13,
  },
});
