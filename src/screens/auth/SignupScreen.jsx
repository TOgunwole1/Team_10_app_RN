import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Logo from "../../components/Logo";
import GradientButton from "../../components/auth/GradientButton";
import InputField from "../../components/auth/InputField";
import { useAuth } from "../../context/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLE_OPTIONS = ["Admin", "Creator", "Customer"];

export default function SignupScreen() {
  const router = useRouter();
  const { signUpWithEmail } = useAuth();
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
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
      role.trim().length > 0 &&
      email.trim().length > 0 &&
      password.trim().length > 0 &&
      confirmPassword.trim().length > 0,
    [confirmPassword, email, fullName, password, role],
  );

  const validate = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!role.trim()) {
      nextErrors.role = "Role is required.";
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
    if (!validate()) return;
    setLoading(true);

    const normalizedRole = role.trim().toLowerCase();
    try {
      await signUpWithEmail({
        username: fullName.trim().replace(/\s+/g, "_").toLowerCase(),
        email: email.trim(),
        password,
        role: normalizedRole === "creator" ? "creator" : "user",
      });
    } catch (err) {
      setLoading(false);
      const msg = err?.status === 409
        ? "An account with this email already exists."
        : String(err?.message || err).slice(0, 120);
      setErrors((prev) => ({ ...prev, email: msg }));
      return;
    }

    setLoading(false);

    if (normalizedRole === "admin") {
      router.replace({ pathname: "/admin/dashboard", params: { role } });
      return;
    }
    router.replace({ pathname: "/home", params: { role } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={[
            "rgba(123,83,255,0.32)",
            "rgba(72,129,255,0.08)",
            "transparent",
          ]}
          style={styles.topGlow}
          pointerEvents="none"
        />
        <LinearGradient
          colors={["rgba(66,123,255,0.2)", "transparent"]}
          style={styles.sideGlow}
          pointerEvents="none"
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
              <View style={styles.logoContainer}>
                <Logo size="medium" showFull />
              </View>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Start building your next game collection.
              </Text>
            </View>

            <View style={styles.formBlock}>
              <View style={styles.formCard}>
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

                {/* Role Selection Dropdown */}
                <Pressable
                  style={[
                    styles.roleDropdown,
                    errors.role && styles.roleDropdownError,
                  ]}
                  onPress={() => setRoleMenuOpen(true)}
                >
                  <Ionicons
                    name="briefcase-outline"
                    size={20}
                    color="#8f9bb3"
                  />
                  <Text
                    style={[
                      styles.roleDropdownText,
                      !role && styles.roleDropdownPlaceholder,
                    ]}
                  >
                    {role || "Select your role"}
                  </Text>
                  <Ionicons
                    name={roleMenuOpen ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#8f9bb3"
                  />
                </Pressable>
                {errors.role && (
                  <Text style={styles.errorText}>{errors.role}</Text>
                )}

                <Modal
                  transparent
                  visible={roleMenuOpen}
                  animationType="fade"
                  onRequestClose={() => setRoleMenuOpen(false)}
                >
                  <Pressable
                    style={styles.roleModalBackdrop}
                    onPress={() => setRoleMenuOpen(false)}
                  >
                    <View style={styles.roleModalContent}>
                      <Text style={styles.roleModalTitle}>Select Role</Text>
                      {ROLE_OPTIONS.map((option) => (
                        <Pressable
                          key={option}
                          style={[
                            styles.roleOption,
                            role === option && styles.roleOptionActive,
                          ]}
                          onPress={() => {
                            setRole(option);
                            setRoleMenuOpen(false);
                            if (errors.role) {
                              setErrors((prev) => ({
                                ...prev,
                                role: undefined,
                              }));
                            }
                          }}
                        >
                          <Text
                            style={[
                              styles.roleOptionText,
                              role === option && styles.roleOptionTextActive,
                            ]}
                          >
                            {option}
                          </Text>
                          {role === option && (
                            <Ionicons
                              name="checkmark"
                              size={20}
                              color="#7b53ff"
                            />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  </Pressable>
                </Modal>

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
                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: undefined,
                      }));
                    }
                  }}
                  error={errors.confirmPassword}
                />

                <View style={styles.formDivider} />

                <GradientButton
                  testID="signup-button"
                  label="Create Account"
                  loading={loading}
                  onPress={handleSignup}
                  disabled={!isFormFilled}
                />
              </View>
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
    marginHorizontal: 0,
  },
  formCard: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
  },
  formDivider: {
    height: 16,
  },
  logoContainer: {
    marginBottom: 16,
    transform: [{ scale: 1 }],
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
  errorText: {
    color: "#ff6b6b",
    fontSize: 12,
    marginBottom: 10,
    marginLeft: 4,
    marginTop: 4,
  },
  roleDropdown: {
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderColor: "#2a3140",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  roleDropdownError: {
    borderColor: "#ff6b6b",
  },
  roleDropdownPlaceholder: {
    color: "#60708b",
  },
  roleDropdownText: {
    color: "#f3f7ff",
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  roleModalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  roleModalContent: {
    backgroundColor: "#1a1f2e",
    borderRadius: 16,
    maxWidth: 320,
    paddingHorizontal: 20,
    paddingVertical: 24,
    width: "100%",
  },
  roleModalTitle: {
    color: "#f3f7ff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  roleOption: {
    alignItems: "center",
    backgroundColor: "#0f1117",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  roleOptionActive: {
    backgroundColor: "rgba(123, 83, 255, 0.15)",
    borderColor: "#7b53ff",
    borderWidth: 1,
  },
  roleOptionText: {
    color: "#8f9bb3",
    fontSize: 16,
    fontWeight: "500",
  },
  roleOptionTextActive: {
    color: "#f3f7ff",
    fontWeight: "600",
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
