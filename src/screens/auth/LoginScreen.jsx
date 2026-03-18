import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GradientButton from "../../components/auth/GradientButton";
import InputField from "../../components/auth/InputField";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isFormFilled = useMemo(
    () => email.trim().length > 0 && password.trim().length > 0,
    [email, password]
  );

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password.trim()) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) {
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setLoading(false);
    router.replace("/home");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={["rgba(124,77,255,0.36)", "rgba(66,123,255,0.08)", "transparent"]}
          style={styles.topGlow}
        />
        <LinearGradient
          colors={["rgba(66,123,255,0.24)", "transparent"]}
          style={styles.sideGlow}
        />

        <KeyboardAvoidingView
          style={styles.keyboardWrap}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.headerBlock}>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>Log in to continue your indie journey.</Text>
            </View>

            <View style={styles.formBlock}>
              <InputField
                icon="mail-outline"
                placeholder="Email address"
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                error={errors.email}
              />
              <InputField
                icon="lock-closed-outline"
                placeholder="Password"
                autoComplete="password"
                secureTextEntry={!showPassword}
                showSecureToggle
                onToggleSecure={() => setShowPassword((prev) => !prev)}
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                error={errors.password}
              />

              <Pressable style={styles.forgotWrap}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </Pressable>

              <GradientButton
                label="Log In"
                loading={loading}
                onPress={handleLogin}
                disabled={!isFormFilled}
              />

              <View style={styles.dividerWrap}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.socialRow}>
                <Pressable style={styles.socialButton}>
                  <Ionicons name="logo-google" color="#edf3ff" size={18} />
                  <Text style={styles.socialText}>Google</Text>
                </Pressable>
                <Pressable style={styles.socialButton}>
                  <Ionicons name="logo-apple" color="#edf3ff" size={18} />
                  <Text style={styles.socialText}>Apple</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.footerWrap}>
              <Text style={styles.footerText}>New here? </Text>
              <Pressable onPress={() => router.push("/signup")}>
                <Text style={styles.footerLink}>Create account</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#0f1117",
    flex: 1,
    paddingHorizontal: 20,
    position: "relative",
  },
  dividerLine: {
    backgroundColor: "rgba(236,243,255,0.12)",
    flex: 1,
    height: 1,
  },
  dividerText: {
    color: "#8b97ae",
    fontSize: 12,
    fontWeight: "700",
    marginHorizontal: 12,
    letterSpacing: 1,
  },
  dividerWrap: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 18,
  },
  footerLink: {
    color: "#96b5ff",
    fontSize: 14,
    fontWeight: "700",
  },
  footerText: {
    color: "#8f9bb3",
    fontSize: 14,
    fontWeight: "500",
  },
  footerWrap: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: "auto",
    paddingBottom: 18,
  },
  forgotText: {
    color: "#8ea4d4",
    fontSize: 13,
    fontWeight: "600",
  },
  forgotWrap: {
    alignSelf: "flex-end",
    marginBottom: 16,
    marginTop: -2,
  },
  formBlock: {
    marginTop: 10,
  },
  headerBlock: {
    marginBottom: 26,
    marginTop: 30,
  },
  keyboardWrap: {
    flex: 1,
  },
  safeArea: {
    backgroundColor: "#0f1117",
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  sideGlow: {
    borderRadius: 220,
    height: 300,
    left: -110,
    position: "absolute",
    top: 220,
    width: 220,
  },
  socialButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    minHeight: 52,
  },
  socialRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  socialText: {
    color: "#ebf1ff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  subtitle: {
    color: "#94a3bf",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    maxWidth: "90%",
  },
  title: {
    color: "#f3f7ff",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  topGlow: {
    borderRadius: 260,
    height: 260,
    position: "absolute",
    right: -90,
    top: -60,
    width: 260,
  },
});
