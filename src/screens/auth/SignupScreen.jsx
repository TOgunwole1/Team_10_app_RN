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

export default function SignupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isFormFilled = useMemo(
    () =>
      fullName.trim().length > 0 &&
      email.trim().length > 0 &&
      password.trim().length > 0 &&
      confirmPassword.trim().length > 0,
    [confirmPassword, email, fullName, password]
  );

  const validate = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password.trim()) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) {
      return;
    }
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1400));
    setLoading(false);
    router.replace("/home");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={["rgba(123,83,255,0.32)", "rgba(72,129,255,0.08)", "transparent"]}
          style={styles.topGlow}
        />
        <LinearGradient
          colors={["rgba(66,123,255,0.2)", "transparent"]}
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
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Start building your next game collection.</Text>
            </View>

            <View style={styles.formBlock}>
              <InputField
                icon="person-outline"
                placeholder="Full name"
                autoCapitalize="words"
                autoComplete="name"
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  if (errors.fullName) {
                    setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }
                }}
                error={errors.fullName}
              />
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
              <InputField
                icon="shield-checkmark-outline"
                placeholder="Confirm password"
                autoComplete="password"
                secureTextEntry={!showConfirmPassword}
                showSecureToggle
                onToggleSecure={() => setShowConfirmPassword((prev) => !prev)}
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  }
                }}
                error={errors.confirmPassword}
              />

              <GradientButton
                label="Create Account"
                loading={loading}
                onPress={handleSignup}
                disabled={!isFormFilled}
              />
            </View>

            <View style={styles.footerWrap}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Pressable onPress={() => router.push("/login")}>
                <Text style={styles.footerLink}>Log in</Text>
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
  formBlock: {
    marginTop: 10,
  },
  headerBlock: {
    marginBottom: 26,
    marginTop: 20,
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
    top: 250,
    width: 220,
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
