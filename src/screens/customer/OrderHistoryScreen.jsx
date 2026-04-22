import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, Dialog, Portal } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "../../utils/api";

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCurrency(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function StatusBadge({ status }) {
  const config = {
    paid: { bg: "rgba(30,180,114,0.18)", color: "#6fffb0", label: "Paid" },
    pending: { bg: "rgba(255,199,0,0.18)", color: "#ffc700", label: "Pending" },
    failed: { bg: "rgba(255,80,80,0.18)", color: "#ff6b6b", label: "Failed" },
    refunded: { bg: "rgba(159,176,214,0.18)", color: "#9fb0d6", label: "Refunded" },
  };
  const c = config[status] || config.pending;
  return (
    <View style={[styles.statusBadge, { backgroundColor: c.bg }]}>
      <Text style={[styles.statusText, { color: c.color }]}>{c.label}</Text>
    </View>
  );
}

function ReceiptModal({ order, visible, onClose }) {
  if (!order) return null;

  const items = order.items || [];

  const handleShare = async () => {
    const itemLines = items
      .map((i) => `  ${i.title} x${i.quantity}  ${formatCurrency(i.lineTotal)}`)
      .join("\n");
    const text =
      `IGM Receipt\n` +
      `Order: ${order.id.slice(0, 8).toUpperCase()}\n` +
      `Date: ${formatDate(order.createdAt)}\n\n` +
      `Items:\n${itemLines}\n\n` +
      `Subtotal: ${formatCurrency(order.subtotal)}\n` +
      `Tax: ${formatCurrency(order.tax)}\n` +
      `Total: ${formatCurrency(order.total)}\n\n` +
      `Status: ${order.status.toUpperCase()}`;
    await Share.share({ message: text, title: "IGM Receipt" });
  };

  if (Platform.OS === "android") {
    return (
      <Portal>
        <Dialog visible={visible} onDismiss={onClose} dismissable>
          <Dialog.Title>
            Receipt #{order.id.slice(0, 8).toUpperCase()}
          </Dialog.Title>
          <Dialog.Content>
            <View style={styles.receiptMeta}>
              <Text style={styles.receiptMetaText}>
                {formatDate(order.createdAt)} at {formatTime(order.createdAt)}
              </Text>
              <StatusBadge status={order.status} />
            </View>

            <View style={styles.receiptDivider} />

            {items.map((item) => (
              <View key={item.id} style={styles.receiptItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.receiptItemTitle}>{item.title}</Text>
                  <Text style={styles.receiptItemQty}>
                    {formatCurrency(item.unitPrice)} x {item.quantity}
                  </Text>
                </View>
                <Text style={styles.receiptItemTotal}>
                  {formatCurrency(item.lineTotal)}
                </Text>
              </View>
            ))}

            <View style={styles.receiptDivider} />

            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Subtotal</Text>
              <Text style={styles.receiptValue}>
                {formatCurrency(order.subtotal)}
              </Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Tax</Text>
              <Text style={styles.receiptValue}>
                {formatCurrency(order.tax)}
              </Text>
            </View>
            <View style={[styles.receiptRow, { marginTop: 4 }]}>
              <Text style={styles.receiptTotalLabel}>Total</Text>
              <Text style={styles.receiptTotalValue}>
                {formatCurrency(order.total)}
              </Text>
            </View>

            {order.emailSent && (
              <View style={styles.emailSentBadge}>
                <Ionicons name="mail-outline" size={14} color="#6fffb0" />
                <Text style={styles.emailSentText}>
                  Confirmation email sent
                </Text>
              </View>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={handleShare} icon="share-variant">
              Share
            </Button>
            <Button onPress={onClose}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    );
  }

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.receiptCard}>
          {/* Header */}
          <View style={styles.receiptHeader}>
            <View>
              <Text style={styles.receiptTitle}>Receipt</Text>
              <Text style={styles.receiptOrderId}>
                #{order.id.slice(0, 8).toUpperCase()}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color="#f6f8ff" />
            </Pressable>
          </View>

          <View style={styles.receiptMeta}>
            <Text style={styles.receiptMetaText}>
              {formatDate(order.createdAt)} at {formatTime(order.createdAt)}
            </Text>
            <StatusBadge status={order.status} />
          </View>

          <View style={styles.receiptDivider} />

          {/* Items */}
          {items.map((item) => (
            <View key={item.id} style={styles.receiptItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.receiptItemTitle}>{item.title}</Text>
                <Text style={styles.receiptItemQty}>
                  {formatCurrency(item.unitPrice)} x {item.quantity}
                </Text>
              </View>
              <Text style={styles.receiptItemTotal}>
                {formatCurrency(item.lineTotal)}
              </Text>
            </View>
          ))}

          <View style={styles.receiptDivider} />

          {/* Totals */}
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Subtotal</Text>
            <Text style={styles.receiptValue}>
              {formatCurrency(order.subtotal)}
            </Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Tax</Text>
            <Text style={styles.receiptValue}>
              {formatCurrency(order.tax)}
            </Text>
          </View>
          <View style={[styles.receiptRow, { marginTop: 4 }]}>
            <Text style={styles.receiptTotalLabel}>Total</Text>
            <Text style={styles.receiptTotalValue}>
              {formatCurrency(order.total)}
            </Text>
          </View>

          {order.emailSent && (
            <View style={styles.emailSentBadge}>
              <Ionicons name="mail-outline" size={14} color="#6fffb0" />
              <Text style={styles.emailSentText}>
                Confirmation email sent
              </Text>
            </View>
          )}

          {/* Actions */}
          <View style={styles.receiptActions}>
            <Pressable style={styles.shareButton} onPress={handleShare}>
              <Ionicons name="share-outline" size={18} color="#dfe7ff" />
              <Text style={styles.shareButtonText}>Share Receipt</Text>
            </Pressable>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function OrderHistoryScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    (async () => {
      try {
        const data = await api.get("/api/orders");
        setOrders(data.orders || []);
      } catch (err) {
        setError(err?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleViewReceipt = useCallback(async (orderId) => {
    try {
      const data = await api.get(`/api/orders/${orderId}`);
      setSelectedOrder(data.order);
    } catch {
      setSelectedOrder(
        orders.find((o) => o.id === orderId) || null,
      );
    }
  }, [orders]);

  const renderOrder = useCallback(
    ({ item: order }) => (
      <Pressable
        style={styles.orderCard}
        onPress={() => handleViewReceipt(order.id)}
      >
        <View style={styles.orderTopRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.orderId}>
              #{order.id.slice(0, 8).toUpperCase()}
            </Text>
            <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
          </View>
          <StatusBadge status={order.status} />
        </View>

        <View style={styles.orderBottomRow}>
          <Text style={styles.orderItemCount}>
            {order.items?.length || "—"} item
            {(order.items?.length || 0) !== 1 ? "s" : ""}
          </Text>
          <Text style={styles.orderTotal}>
            {formatCurrency(order.total)}
          </Text>
        </View>

        <View style={styles.viewReceiptRow}>
          <Text style={styles.viewReceiptText}>View receipt</Text>
          <Ionicons name="chevron-forward" size={14} color="#1D61E7" />
        </View>
      </Pressable>
    ),
    [handleViewReceipt],
  );

  const keyExtractor = useCallback((item) => item.id, []);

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

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#f6f8ff" />
        </Pressable>
        <Text style={styles.headerTitle}>Order History</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#1D61E7" />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={48} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => {
              hasFetched.current = false;
              setLoading(true);
              setError(null);
            }}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="receipt-outline" size={48} color="#7b8d9d" />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Your purchase history will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={keyExtractor}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <ReceiptModal
        order={selectedOrder}
        visible={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0b101f",
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  headerTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "800",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  loadingText: {
    color: "#9fb0d6",
    fontSize: 14,
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 14,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "rgba(29,97,231,0.2)",
    borderWidth: 1,
    borderColor: "rgba(29,97,231,0.45)",
  },
  retryText: {
    color: "#dfe7ff",
    fontSize: 13,
    fontWeight: "700",
  },
  emptyTitle: {
    color: "#f6f8ff",
    fontSize: 18,
    fontWeight: "700",
  },
  emptySubtitle: {
    color: "#7b8d9d",
    fontSize: 14,
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 40,
    gap: 12,
  },

  // Order card
  orderCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  orderTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  orderId: {
    color: "#f6f8ff",
    fontSize: 15,
    fontWeight: "700",
  },
  orderDate: {
    color: "#7b8d9d",
    fontSize: 12,
    marginTop: 2,
  },
  orderBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  orderItemCount: {
    color: "#9fb0d6",
    fontSize: 13,
  },
  orderTotal: {
    color: "#1D61E7",
    fontSize: 18,
    fontWeight: "800",
  },
  viewReceiptRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    paddingTop: 10,
  },
  viewReceiptText: {
    color: "#1D61E7",
    fontSize: 13,
    fontWeight: "700",
  },

  // Status badge
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Receipt modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  receiptCard: {
    backgroundColor: "#131929",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
    maxHeight: "85%",
  },
  receiptHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  receiptTitle: {
    color: "#f6f8ff",
    fontSize: 22,
    fontWeight: "800",
  },
  receiptOrderId: {
    color: "#7b8d9d",
    fontSize: 13,
    marginTop: 2,
  },
  receiptMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  receiptMetaText: {
    color: "#9fb0d6",
    fontSize: 13,
  },
  receiptDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    marginVertical: 14,
  },
  receiptItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  receiptItemTitle: {
    color: "#f6f8ff",
    fontSize: 14,
    fontWeight: "600",
  },
  receiptItemQty: {
    color: "#7b8d9d",
    fontSize: 12,
    marginTop: 2,
  },
  receiptItemTotal: {
    color: "#f6f8ff",
    fontSize: 15,
    fontWeight: "700",
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  receiptLabel: {
    color: "#9fb0d6",
    fontSize: 13,
  },
  receiptValue: {
    color: "#f6f8ff",
    fontSize: 13,
    fontWeight: "600",
  },
  receiptTotalLabel: {
    color: "#f6f8ff",
    fontSize: 16,
    fontWeight: "800",
  },
  receiptTotalValue: {
    color: "#1D61E7",
    fontSize: 18,
    fontWeight: "800",
  },
  emailSentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(30,180,114,0.12)",
    borderWidth: 1,
    borderColor: "rgba(30,180,114,0.3)",
  },
  emailSentText: {
    color: "#6fffb0",
    fontSize: 12,
    fontWeight: "600",
  },
  receiptActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  shareButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },
  shareButtonText: {
    color: "#dfe7ff",
    fontSize: 14,
    fontWeight: "700",
  },
  closeButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#1D61E7",
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
