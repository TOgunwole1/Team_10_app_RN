import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";
import BottomNav from "../../components/BottomNav";

export default function CheckoutScreen() {
  const router = useRouter();
  const { role = "Customer" } = useLocalSearchParams();
  const [processingPayment, setProcessingPayment] = useState(false);

  const handleCompletePayment = async () => {
    setProcessingPayment(true);
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setProcessingPayment(false);
    // TODO: Navigate to order confirmation
    router.push({ pathname: "/home", params: { role } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.backgroundLayer} pointerEvents="none">
        <LinearGradient
          colors={["#0f1117", "#0b101f"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#f6f8ff" />
            </Pressable>
            <Text style={styles.title}>Checkout</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Order Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={styles.summaryItem}>
              <Text style={styles.itemLabel}>Subtotal</Text>
              <Text style={styles.itemValue}>$47.50</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.itemLabel}>Tax</Text>
              <Text style={styles.itemValue}>$4.75</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.itemLabel, styles.totalLabel]}>Total</Text>
              <Text style={[styles.itemValue, styles.totalValue]}>$52.25</Text>
            </View>
          </View>

          {/* Placeholder for form - Match your Figma design here */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <Text style={styles.helper}>
              Add your payment details here (match your Figma 154-277 design)
            </Text>
          </View>
        </ScrollView>

        {/* Complete Payment Button */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={[
              styles.completeButton,
              processingPayment && styles.buttonLoading,
            ]}
            onPress={handleCompletePayment}
            disabled={processingPayment}
          >
            {processingPayment ? (
              <Text style={styles.buttonText}>Processing payment...</Text>
            ) : (
              <>
                <Ionicons name="card-outline" size={18} color="#fff" />
                <Text style={styles.buttonText}>Complete Payment</Text>
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Bottom Navigation */}
      <BottomNav activeTab="bag" role={role} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0f1117",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 150,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#f6f8ff",
  },
  summaryCard: {
    marginHorizontal: 16,
    backgroundColor: "#1a2332",
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#dfe7ff",
    marginBottom: 12,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: 4,
  },
  itemLabel: {
    color: "#8a97af",
    fontSize: 13,
  },
  itemValue: {
    color: "#f6f8ff",
    fontSize: 13,
    fontWeight: "600",
  },
  totalLabel: {
    fontWeight: "700",
    color: "#f6f8ff",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#dfe7ff",
    marginBottom: 12,
  },
  helper: {
    color: "#cbd4f1",
    fontSize: 12,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 90,
    left: 16,
    right: 16,
  },
  completeButton: {
    backgroundColor: "#1D61E7",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonLoading: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
