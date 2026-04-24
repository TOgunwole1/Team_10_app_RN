import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useMemo, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Appbar, Button, Card } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNav from "../components/BottomNav";
import { useAuth } from "../context/AuthContext";

const PAYMENT_TOOLTIPS = {
  card: "Scan with camera or upload a card photo. We parse the image text and save detected card details.",
  paypal:
    "One-time PayPal setup links your account and enables quick checkout.",
  applePay:
    "One-time Apple Pay setup enables biometric checkout on supported devices.",
};

function detectCardBrand(cardNumber) {
  if (!cardNumber) return "Card";
  if (/^4/.test(cardNumber)) return "Visa";
  if (/^5[1-5]/.test(cardNumber)) return "Mastercard";
  if (/^3[47]/.test(cardNumber)) return "American Express";
  if (/^6/.test(cardNumber)) return "Discover";
  return "Card";
}

function parseCardDataFromText(rawText) {
  const text = String(rawText || "").replace(/\r/g, "\n");
  const compact = text.replace(/\s+/g, " ");

  const numberMatch = compact.match(/(?:\d[ -]*){13,19}/);
  const cardNumber = numberMatch ? numberMatch[0].replace(/[^0-9]/g, "") : null;

  const expiryMatch = text.match(/(0[1-9]|1[0-2])\s*\/?\s*([0-9]{2}|[0-9]{4})/);
  const expiry = expiryMatch
    ? `${expiryMatch[1]}/${String(expiryMatch[2]).slice(-2)}`
    : null;

  const holderMatch = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[A-Z][A-Z ]{4,}$/.test(line))
    .find((line) => !line.includes("VALID") && !line.includes("THRU"));

  if (!cardNumber || !expiry) {
    return null;
  }

  return {
    brand: detectCardBrand(cardNumber),
    last4: cardNumber.slice(-4),
    expiry,
    holder: holderMatch || "Card Holder",
  };
}

const settingGroups = [
  {
    id: "g1",
    title: "Account",
    rows: [
      { id: "r1", label: "Profile information", icon: "person-outline" },
      { id: "r2", label: "Email and password", icon: "mail-outline" },
      { id: "r7", label: "Order history", icon: "receipt-outline" },
    ],
  },
  {
    id: "g2",
    title: "Preferences",
    rows: [
      { id: "r3", label: "Notifications", icon: "notifications-outline" },
      { id: "r4", label: "Privacy", icon: "shield-checkmark-outline" },
    ],
  },
  {
    id: "g3",
    title: "Support",
    rows: [
      { id: "r5", label: "Help center", icon: "help-circle-outline" },
      { id: "r6", label: "Log out", icon: "log-out-outline" },
    ],
  },
];

function SettingsScreen({ forcedRole, hideBackButton = false }) {
  const router = useRouter();
  const { signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/login");
        },
      },
    ]);
  };
  const params = useLocalSearchParams();
  const roleParam = Array.isArray(params.role) ? params.role[0] : params.role;
  const role = (forcedRole || roleParam || "customer").toLowerCase();
  const isAdmin = role === "admin";
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("card");
  const [isScanningCard, setIsScanningCard] = useState(false);
  const [cardDetails, setCardDetails] = useState(null);
  const [walletSetup, setWalletSetup] = useState({
    paypal: false,
    applePay: false,
  });
  const [activeTooltip, setActiveTooltip] = useState(null);

  const navActiveTab = isAdmin
    ? "settings"
    : role === "creator"
      ? "avatar"
      : "user";
  const roleLabel = isAdmin
    ? "Admin"
    : role === "creator"
      ? "Creator"
      : "Customer";
  const shouldHideBackButton = hideBackButton || isAdmin;

  const paymentMethods = useMemo(
    () => [
      {
        id: "card",
        label: "Card",
        icon: "card-outline",
        configured: Boolean(cardDetails),
      },
      {
        id: "paypal",
        label: "PayPal",
        icon: "logo-paypal",
        configured: walletSetup.paypal,
      },
      {
        id: "applePay",
        label: "Apple Pay",
        icon: "logo-apple",
        configured: walletSetup.applePay,
      },
    ],
    [cardDetails, walletSetup],
  );

  const scanCardFromCamera = async () => {
    if (isScanningCard) return;

    try {
      setIsScanningCard(true);

      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Camera permission required",
          "Please allow camera access to scan and parse your card.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }

      const parsedCard = await parseCardFromImage(result.assets[0].uri);
      if (!parsedCard) {
        Alert.alert(
          "Card not detected",
          "We could not parse a valid card number and expiry. Try again with better lighting and align the card fully.",
        );
        return;
      }

      setCardDetails(parsedCard);
      setSelectedPaymentMethod("card");
      Alert.alert(
        "Card scanned",
        `${parsedCard.brand} ending in ${parsedCard.last4} saved.`,
      );
    } catch (_error) {
      Alert.alert(
        "Camera unavailable",
        "On emulators, use 'Upload card image' below to parse a card photo.",
      );
    } finally {
      setIsScanningCard(false);
    }
  };

  const parseCardFromImage = async (imageUri) => {
    const formData = new FormData();
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("detectOrientation", "true");
    formData.append("scale", "true");
    formData.append("OCREngine", "2");
    formData.append("file", {
      uri: imageUri,
      name: "card-scan.jpg",
      type: "image/jpeg",
    });

    const ocrResponse = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      headers: {
        apikey: "helloworld",
      },
      body: formData,
    });

    if (!ocrResponse.ok) {
      throw new Error("OCR request failed");
    }

    const ocrJson = await ocrResponse.json();
    const parsedText =
      ocrJson?.ParsedResults?.[0]?.ParsedText ||
      ocrJson?.ParsedResults?.map((r) => r?.ParsedText || "").join("\n") ||
      "";

    return parseCardDataFromText(parsedText);
  };

  const scanCardFromLibrary = async () => {
    if (isScanningCard) return;

    try {
      setIsScanningCard(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Photo permission required",
          "Please allow photo library access to upload a card image.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }

      const parsedCard = await parseCardFromImage(result.assets[0].uri);
      if (!parsedCard) {
        Alert.alert(
          "Card not detected",
          "Could not parse a valid card from the selected image. Try a clearer card photo.",
        );
        return;
      }

      setCardDetails(parsedCard);
      setSelectedPaymentMethod("card");
      Alert.alert(
        "Card parsed",
        `${parsedCard.brand} ending in ${parsedCard.last4} saved.`,
      );
    } catch (_error) {
      Alert.alert("Upload failed", "We could not process the selected image.");
    } finally {
      setIsScanningCard(false);
    }
  };

  const setupWallet = (methodId) => {
    setWalletSetup((current) => ({
      ...current,
      [methodId]: true,
    }));
    setSelectedPaymentMethod(methodId);
  };

  const selectPaymentMethod = (method) => {
    if (!method.configured) {
      setActiveTooltip(method.id);
      return;
    }

    setSelectedPaymentMethod(method.id);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0b101f", "#0f1430", "#090c17"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {Platform.OS === "android" ? (
          <Appbar.Header elevated style={styles.androidAppbar}>
            {!shouldHideBackButton ? (
              <Appbar.BackAction onPress={() => router.back()} />
            ) : null}
            <Appbar.Content
              title="Settings"
              subtitle={`${roleLabel} account`}
              titleStyle={styles.androidAppbarTitle}
              subtitleStyle={styles.androidAppbarSubtitle}
            />
          </Appbar.Header>
        ) : (
          <View style={styles.headerRow}>
            {shouldHideBackButton ? (
              <View style={styles.backButtonSpacer} />
            ) : (
              <Pressable
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={20} color="#f6f8ff" />
              </Pressable>
            )}
          </View>
        )}

        {Platform.OS === "android" ? (
          <Card mode="elevated" style={styles.androidCard}>
            <Card.Title
              title="Payment information"
              subtitle={`${roleLabel} one-time payment setup. Choose your default checkout method.`}
              titleVariant="titleMedium"
              subtitleVariant="bodyMedium"
            />
            <Card.Content>
              <Button
                mode="contained-tonal"
                icon="camera"
                onPress={scanCardFromCamera}
                loading={isScanningCard}
                style={styles.androidCardButton}
              >
                Scan card with camera
              </Button>
              <Button
                mode="outlined"
                icon="image"
                onPress={scanCardFromLibrary}
                style={styles.androidCardButton}
              >
                Upload card image
              </Button>

              {cardDetails ? (
                <Card mode="outlined" style={styles.androidNestedCard}>
                  <Card.Content>
                    <Text style={styles.savedCardTitle}>Saved card</Text>
                    <Text style={styles.savedCardText}>
                      {cardDetails.brand} •••• {cardDetails.last4} · Exp{" "}
                      {cardDetails.expiry}
                    </Text>
                    <Text style={styles.savedCardText}>
                      Holder: {cardDetails.holder}
                    </Text>
                  </Card.Content>
                </Card>
              ) : null}

              {paymentMethods.map((method) => {
                const isSelected = selectedPaymentMethod === method.id;

                return (
                  <Card
                    key={method.id}
                    mode="outlined"
                    style={styles.androidNestedCard}
                  >
                    <Card.Content>
                      <Pressable
                        style={styles.paymentRow}
                        onPress={() => selectPaymentMethod(method)}
                      >
                        <View style={styles.rowIconWrap}>
                          <Ionicons
                            name={method.icon}
                            size={16}
                            color="#dfe7ff"
                          />
                        </View>
                        <View style={styles.paymentTextCol}>
                          <Text style={styles.rowLabel}>{method.label}</Text>
                          <Text style={styles.paymentStateText}>
                            {method.configured
                              ? "Configured"
                              : "Setup required"}
                          </Text>
                        </View>
                        <Pressable
                          style={styles.tooltipButton}
                          onPress={() =>
                            setActiveTooltip((current) =>
                              current === method.id ? null : method.id,
                            )
                          }
                        >
                          <Ionicons
                            name="information-circle-outline"
                            size={18}
                            color="#9fb0d6"
                          />
                        </Pressable>
                        {!method.configured && method.id !== "card" ? (
                          <Pressable
                            style={styles.setupButton}
                            onPress={() => setupWallet(method.id)}
                          >
                            <Text style={styles.setupButtonText}>Set up</Text>
                          </Pressable>
                        ) : (
                          <View style={styles.radioOuter}>
                            {isSelected ? (
                              <View style={styles.radioInner} />
                            ) : null}
                          </View>
                        )}
                      </Pressable>
                    </Card.Content>
                  </Card>
                );
              })}

              {activeTooltip === "card" ? (
                <Text style={styles.androidHelperText}>
                  {PAYMENT_TOOLTIPS.card}
                </Text>
              ) : null}
            </Card.Content>
          </Card>
        ) : (
          <View style={styles.groupCard}>
            <Text style={styles.groupTitle}>Payment information</Text>
            <Text style={styles.groupSubtitle}>
              {roleLabel} one-time payment setup. Choose your default checkout
              method.
            </Text>

            <Pressable
              style={styles.scanCardButton}
              onPress={scanCardFromCamera}
            >
              <Ionicons name="camera-outline" size={15} color="#dfe7ff" />
              <Text style={styles.scanCardButtonText}>
                {isScanningCard
                  ? "Scanning and parsing card..."
                  : "Scan card with camera"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.uploadCardButton}
              onPress={scanCardFromLibrary}
            >
              <Ionicons name="images-outline" size={15} color="#dfe7ff" />
              <Text style={styles.scanCardButtonText}>
                Upload card image (emulator friendly)
              </Text>
            </Pressable>

            {cardDetails ? (
              <View style={styles.savedCardWrap}>
                <Text style={styles.savedCardTitle}>Saved card</Text>
                <Text style={styles.savedCardText}>
                  {cardDetails.brand} •••• {cardDetails.last4} · Exp{" "}
                  {cardDetails.expiry}
                </Text>
                <Text style={styles.savedCardText}>
                  Holder: {cardDetails.holder}
                </Text>
              </View>
            ) : null}

            {paymentMethods.map((method) => {
              const isSelected = selectedPaymentMethod === method.id;

              return (
                <View key={method.id}>
                  <Pressable
                    style={[
                      styles.paymentRow,
                      isSelected && styles.paymentRowSelected,
                    ]}
                    onPress={() => selectPaymentMethod(method)}
                  >
                    <View style={styles.rowIconWrap}>
                      <Ionicons name={method.icon} size={16} color="#dfe7ff" />
                    </View>

                    <View style={styles.paymentTextCol}>
                      <Text style={styles.rowLabel}>{method.label}</Text>
                      <Text style={styles.paymentStateText}>
                        {method.configured ? "Configured" : "Setup required"}
                      </Text>
                    </View>

                    <Pressable
                      style={styles.tooltipButton}
                      onPress={() =>
                        setActiveTooltip((current) =>
                          current === method.id ? null : method.id,
                        )
                      }
                    >
                      <Ionicons
                        name="information-circle-outline"
                        size={18}
                        color="#9fb0d6"
                      />
                    </Pressable>

                    {!method.configured && method.id !== "card" ? (
                      <Pressable
                        style={styles.setupButton}
                        onPress={() => setupWallet(method.id)}
                      >
                        <Text style={styles.setupButtonText}>Set up</Text>
                      </Pressable>
                    ) : (
                      <View style={styles.radioOuter}>
                        {isSelected ? <View style={styles.radioInner} /> : null}
                      </View>
                    )}
                  </Pressable>

                  {activeTooltip === method.id ? (
                    <View style={styles.tooltipCard}>
                      <Text style={styles.tooltipText}>
                        {PAYMENT_TOOLTIPS[method.id]}
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}

        {Platform.OS === "android"
          ? settingGroups.map((group) => (
              <Card key={group.id} mode="outlined" style={styles.androidCard}>
                <Card.Title title={group.title} titleVariant="titleMedium" />
                <Card.Content>
                  {group.rows.map((row) => (
                    <Pressable
                      key={row.id}
                      style={styles.row}
                      onPress={() => {
                        if (row.id === "r1") {
                          router.push({
                            pathname: "/edit-profile",
                            params: { role },
                          });
                        } else if (row.id === "r7") {
                          router.push("/order-history");
                        } else if (row.id === "r6") {
                          handleLogout();
                        }
                      }}
                    >
                      <View style={styles.rowIconWrap}>
                        <Ionicons name={row.icon} size={16} color="#dfe7ff" />
                      </View>
                      <Text style={styles.rowLabel}>{row.label}</Text>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color="#8b98b9"
                      />
                    </Pressable>
                  ))}
                </Card.Content>
              </Card>
            ))
          : settingGroups.map((group) => (
              <View key={group.id} style={styles.groupCard}>
                <Text style={styles.groupTitle}>{group.title}</Text>
                {group.rows.map((row) => (
                  <Pressable
                    key={row.id}
                    style={styles.row}
                    onPress={() => {
                      if (row.id === "r1") {
                        router.push({
                          pathname: "/edit-profile",
                          params: { role },
                        });
                      } else if (row.id === "r7") {
                        router.push("/order-history");
                      }
                    }}
                  >
                    <View style={styles.rowIconWrap}>
                      <Ionicons name={row.icon} size={16} color="#dfe7ff" />
                    </View>
                    <Text style={styles.rowLabel}>{row.label}</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#8b98b9"
                    />
                  </Pressable>
                ))}
              </View>
            ))}
      </ScrollView>

      <BottomNav role={role} activeTab={navActiveTab} />
    </SafeAreaView>
  );
}

const MemoizedSettingsScreen = memo(SettingsScreen);
export default MemoizedSettingsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b101f",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  androidAppbar: {
    marginHorizontal: 0,
    backgroundColor: "transparent",
  },
  androidAppbarTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  androidAppbarSubtitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 120,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonSpacer: {
    width: 36,
    height: 36,
  },
  groupCard: {
    borderRadius: 18,
    padding: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 8,
  },
  groupTitle: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 2,
  },
  groupSubtitle: {
    color: "#9fb0d6",
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  scanCardButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 8,
    backgroundColor: "rgba(29,97,231,0.2)",
    borderWidth: 1,
    borderColor: "rgba(29,97,231,0.45)",
  },
  uploadCardButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  androidCard: {
    marginBottom: 12,
    backgroundColor: "#11172b",
  },
  androidCardButton: {
    marginBottom: 10,
  },
  androidNestedCard: {
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: "#0f162a",
  },
  androidHelperText: {
    color: "#9fb0d6",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  scanCardButtonText: {
    color: "#dfe7ff",
    fontSize: 12,
    fontWeight: "700",
  },
  savedCardWrap: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    backgroundColor: "rgba(30,180,114,0.16)",
    borderWidth: 1,
    borderColor: "rgba(30,180,114,0.36)",
    gap: 2,
  },
  savedCardTitle: {
    color: "#d4ffe7",
    fontSize: 12,
    fontWeight: "800",
  },
  savedCardText: {
    color: "#e8fff1",
    fontSize: 12,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "rgba(223,231,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.08)",
    marginBottom: 8,
  },
  paymentRowSelected: {
    borderColor: "rgba(66,123,255,0.7)",
    backgroundColor: "rgba(66,123,255,0.14)",
  },
  paymentTextCol: {
    flex: 1,
    gap: 2,
  },
  paymentStateText: {
    color: "#9fb0d6",
    fontSize: 11,
  },
  tooltipButton: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  setupButton: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  setupButtonText: {
    color: "#dfe7ff",
    fontSize: 11,
    fontWeight: "700",
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#9fb0d6",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#dfe7ff",
  },
  tooltipCard: {
    marginTop: -4,
    marginBottom: 8,
    marginHorizontal: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(12,17,34,0.95)",
    borderWidth: 1,
    borderColor: "rgba(159,176,214,0.35)",
  },
  tooltipText: {
    color: "#d7e1fb",
    fontSize: 11,
    lineHeight: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "rgba(223,231,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(223,231,255,0.08)",
  },
  rowIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(29,97,231,0.23)",
  },
  rowLabel: {
    flex: 1,
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "700",
  },
});
