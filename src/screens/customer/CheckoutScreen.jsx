import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useContext, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { CartContext } from "../../context/CartContext";
import { api } from "../../utils/api";

const TAX_RATE = 0.10;

export default function CheckoutScreen() {
  const router = useRouter();
  const { role = "Customer" } = useLocalSearchParams();
  const { cartItems, cartTotal, clearCart, showSuccessNotification } =
    useContext(CartContext);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState(null);

  const tax = useMemo(() => cartTotal * TAX_RATE, [cartTotal]);
  const total = useMemo(() => cartTotal + tax, [cartTotal, tax]);

  const handleCompletePayment = useCallback(async () => {
    if (cartItems.length === 0) return;
    setProcessingPayment(true);
    setPaymentError(null);
    try {
      const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const orderItems = cartItems.map((item) => ({
        gameId: UUID_RE.test(item.id) ? item.id : null,
        title: item.title,
        unitPrice: item.originalPrice * (1 - (item.discountPercent || 0) / 100),
        quantity: item.quantity,
      }));

      await api.post("/api/orders", { items: orderItems });
      clearCart();
      showSuccessNotification("Payment successful! A confirmation email has been sent.");
      router.push({ pathname: "/home", params: { role } });
    } catch (err) {
      const message =
        err?.status === 401
          ? "Please log in to complete your purchase."
          : err?.message || "Payment failed. Please try again.";
      setPaymentError(message);
    } finally {
      setProcessingPayment(false);
    }
  }, [cartItems, clearCart, showSuccessNotification, router, role]);

  const renderCartItem = useCallback(({ item }) => {
    const price = item.originalPrice * (1 - (item.discountPercent || 0) / 100);
    const imageSource =
      typeof item.image === "string" ? { uri: item.image } : item.image;
    return (
      <View style={styles.cartItem}>
        <Image source={imageSource} style={styles.cartItemImage} />
        <View style={styles.cartItemInfo}>
          <Text style={styles.cartItemTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.cartItemQty}>Qty: {item.quantity}</Text>
        </View>
        <Text style={styles.cartItemPrice}>
          ${(price * item.quantity).toFixed(2)}
        </Text>
      </View>
    );
  }, []);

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
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#f6f8ff" />
          </Pressable>
          <Text style={styles.title}>Checkout</Text>
          <View style={{ width: 24 }} />
        </View>

        {cartItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={48} color="#7b8d9d" />
            <Text style={styles.emptyText}>Your cart is empty</Text>
          </View>
        ) : (
          <>
            {/* Cart Items */}
            <FlatList
              data={cartItems}
              keyExtractor={(item) => item.id}
              renderItem={renderCartItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={
                <>
                  {/* Order Summary */}
                  <View style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>Order Summary</Text>
                    <View style={styles.summaryItem}>
                      <Text style={styles.itemLabel}>
                        Subtotal ({cartItems.length} item
                        {cartItems.length !== 1 ? "s" : ""})
                      </Text>
                      <Text style={styles.itemValue}>
                        ${cartTotal.toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.summaryItem}>
                      <Text style={styles.itemLabel}>Tax (10%)</Text>
                      <Text style={styles.itemValue}>${tax.toFixed(2)}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.summaryItem}>
                      <Text style={[styles.itemLabel, styles.totalLabel]}>
                        Total
                      </Text>
                      <Text style={[styles.itemValue, styles.totalValue]}>
                        ${total.toFixed(2)}
                      </Text>
                    </View>
                  </View>

                  {/* Payment Method Placeholder */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <Text style={styles.helper}>
                      Add your payment details here
                    </Text>
                  </View>
                </>
              }
            />

            {/* Error message */}
            {paymentError && (
              <Text style={styles.errorText}>{paymentError}</Text>
            )}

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
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.buttonText}>Processing...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="card-outline" size={18} color="#fff" />
                    <Text style={styles.buttonText}>
                      Pay ${total.toFixed(2)}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </>
        )}
      </KeyboardAvoidingView>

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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 150,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#f6f8ff",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    color: "#7b8d9d",
    fontSize: 16,
    fontWeight: "600",
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a2332",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
  },
  cartItemImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#303649",
  },
  cartItemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cartItemTitle: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "600",
  },
  cartItemQty: {
    color: "#7b8d9d",
    fontSize: 12,
    marginTop: 2,
  },
  cartItemPrice: {
    color: "#1D61E7",
    fontSize: 15,
    fontWeight: "700",
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 16,
    marginBottom: 8,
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
