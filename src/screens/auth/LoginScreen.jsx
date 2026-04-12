import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
    Animated,
    Easing,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Logo from "../../components/Logo";
import GradientButton from "../../components/auth/GradientButton";
import { useAuth } from "../../context/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLE_OPTIONS = ["Admin", "Creator", "Customer"];

export default function LoginScreen() {
  const router = useRouter();
  const { signInWithEmail, signUpWithEmail } = useAuth();
  const [role, setRole] = useState("");
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const logoCollapse = useRef(new Animated.Value(0)).current;

  const isFormFilled = useMemo(
    () =>
      role.trim().length > 0 &&
      email.trim().length > 0 &&
      password.trim().length > 0,
    [email, password, role],
  );

  const validate = () => {
    const nextErrors = {};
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
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const authenticate = async (emailArg, passwordArg, roleArg) => {
    // Try login. If it fails for ANY reason other than a real network error,
    // try register as a fallback (user may not exist yet). Throws on total failure.
    try {
      await signInWithEmail(emailArg, passwordArg);
      return;
    } catch (loginErr) {
      // Network error → rethrow immediately so caller can show offline state.
      if (!loginErr?.status) throw loginErr;
    }
    await signUpWithEmail({
      email: emailArg,
      password: passwordArg,
      username: emailArg.split("@")[0] || `user${Date.now()}`,
      role: roleArg === "creator" ? "creator" : "user",
    });
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      await authenticate(email.trim(), password, role.trim().toLowerCase());
    } catch (err) {
      setLoading(false);
      setErrors((prev) => ({
        ...prev,
        password: String(err?.message || err).slice(0, 120),
      }));
      return;
    }

    await new Promise((resolve) =>
      Animated.timing(logoCollapse, {
        toValue: 1,
        duration: 450,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }).start(resolve),
    );
    setLoading(false);
    const normalizedRole = role.trim().toLowerCase();
    const resolvedRole = normalizedRole || "customer";

    if (resolvedRole === "admin") {
      router.replace({ pathname: "/admin/dashboard", params: { role: resolvedRole } });
      return;
    }

    if (resolvedRole === "creator") {
      router.replace({ pathname: "/creator", params: { role: resolvedRole } });
      return;
    }

    router.replace({ pathname: "/home", params: { role: resolvedRole } });
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={[
          "rgba(124,77,255,0.36)",
          "rgba(66,123,255,0.08)",
          "transparent",
        ]}
        style={styles.topGlow}
      />
      <LinearGradient
        colors={["rgba(66,123,255,0.24)", "transparent"]}
        style={styles.sideGlow}
      />
      <View style={styles.container}>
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
                <Logo size="medium" showFull collapseProgress={logoCollapse} />
              </View>
              <Text style={styles.title}>Welcome Back</Text>
            </View>

            {/* Form Block */}
            <View style={styles.formBlock}>
              <View style={styles.card}>
                {/* Role Selection Dropdown */}
                <Pressable
                  style={styles.cardRow}
                  onPress={() => setRoleMenuOpen(true)}
                >
                  <Ionicons
                    name="briefcase-outline"
                    size={18}
                    color="#93a4c4"
                    style={styles.cardIcon}
                  />
                  <Text
                    style={[
                      styles.cardInputText,
                      !role && styles.cardPlaceholder,
                    ]}
                  >
                    {role || "Select your role"}
                  </Text>
                  <Ionicons
                    name={roleMenuOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#93a4c4"
                  />
                </Pressable>
                <View style={styles.cardDivider} />

                <View style={styles.cardRow}>
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color="#93a4c4"
                    style={styles.cardIcon}
                  />
                  <TextInput
                    value={email}
                    onChangeText={(value) => {
                      setEmail(value);
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="Email address"
                    placeholderTextColor="#7f8ba3"
                    keyboardType="email-address"
                    autoComplete="email"
                    autoCapitalize="none"
                    style={styles.cardInput}
                  />
                </View>
                <View style={styles.cardDivider} />

                <View style={styles.cardRow}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color="#93a4c4"
                    style={styles.cardIcon}
                  />
                  <TextInput
                    value={password}
                    onChangeText={(value) => {
                      setPassword(value);
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder="Password"
                    placeholderTextColor="#7f8ba3"
                    autoComplete="password"
                    secureTextEntry={!showPassword}
                    style={styles.cardInput}
                  />
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showPassword ? "eye-outline" : "eye-off-outline"}
                      size={18}
                      color="#93a4c4"
                    />
                  </Pressable>
                </View>
              </View>

              {errors.role ? (
                <Text style={styles.errorText}>{errors.role}</Text>
              ) : null}
              {errors.email ? (
                <Text style={styles.errorText}>{errors.email}</Text>
              ) : null}
              {errors.password ? (
                <Text style={styles.errorText}>{errors.password}</Text>
              ) : null}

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
                            setErrors((prev) => ({ ...prev, role: undefined }));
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

              <Pressable style={styles.forgotWrap}>
                <Text style={styles.forgotText}>Forgot Your Password ?</Text>
              </Pressable>

              <GradientButton
                label="Log In"
                loading={loading}
                onPress={handleLogin}
              />

              <View style={styles.dividerWrap}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.socialRow}>
                <Pressable style={styles.socialButton} onPress={() => null}>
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
  errorText: {
    color: "#ff6b6b",
    fontSize: 12,
    marginLeft: 6,
    marginTop: 6,
  },
  eyeButton: {
    alignItems: "center",
    height: 32,
    justifyContent: "center",
    width: 32,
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
  card: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  cardDivider: {
    backgroundColor: "rgba(255,255,255,0.12)",
    height: StyleSheet.hairlineWidth + 0.5,
    marginLeft: 38,
  },
  cardIcon: {
    marginRight: 12,
  },
  cardInput: {
    color: "#f3f7ff",
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    paddingVertical: 12,
  },
  cardInputText: {
    color: "#f3f7ff",
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    paddingVertical: 12,
  },
  cardPlaceholder: {
    color: "#7f8ba3",
  },
  cardRow: {
    alignItems: "center",
    flexDirection: "row",
    paddingVertical: 6,
  },
  roleDropdown: {
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderColor: "#2a3140",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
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
  forgotText: {
    color: "#8ea4d4",
    fontSize: 13,
    fontWeight: "600",
  },
  forgotWrap: {
    alignSelf: "flex-end",
    marginBottom: 18,
    marginTop: 12,
  },
  formBlock: {
    marginTop: 10,
  },
  headerBlock: {
    marginBottom: 26,
    marginTop: 30,
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: 16,
  },
  keyboardWrap: {
    flex: 1,
  },
  safeArea: {
    backgroundColor: "#0f1117",
    flex: 1,
    position: "relative",
  },
  scrollContent: {
    flexGrow: 1,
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
  sideGlow: {
    borderRadius: 220,
    height: 300,
    left: -110,
    position: "absolute",
    top: 160,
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
