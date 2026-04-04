import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";

const mockCartItems = [
  {
    id: "1",
    title: "Grand Theft Auto V",
    platform: "Windows",
    image: "https://via.placeholder.com/72",
    originalPrice: 20,
    discountPercent: 50,
    quantity: 1,
  },
  {
    id: "2",
    title: "Dead by Daylight",
    platform: "Windows",
    image: "https://via.placeholder.com/72",
    originalPrice: 18,
    discountPercent: 70,
    quantity: 1,
  },
  {
    id: "3",
    title: "Battlefield 4™",
    platform: "Windows",
    image: "https://via.placeholder.com/72",
    originalPrice: 35,
    discountPercent: 0,
    quantity: 1,
  },
];

export default function CartScreen() {
  const router = useRouter();
  const { role = "Customer" } = useLocalSearchParams();
  const [items, setItems] = useState(mockCartItems);
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    setIsLoading(true);
    // Simulate loading for 1.5 seconds
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    router.push({ pathname: "/checkout", params: { role } });
  };

  const calculatePrice = (originalPrice, discountPercent) => {
    return originalPrice * (1 - discountPercent / 100);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const price = calculatePrice(item.originalPrice, item.discountPercent);
      return sum + price * item.quantity;
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleQuantityChange = (itemId, change) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item,
      ),
    );
  };

  const handleRemoveItem = (itemId) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  };

  const renderCartItem = ({ item }) => {
    const discountedPrice = calculatePrice(
      item.originalPrice,
      item.discountPercent,
    );

    return (
      <View style={styles.cartItemContainer}>
        <Image source={{ uri: item.image }} style={styles.itemImage} />

        <View style={styles.itemDetailsContainer}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemPlatform}>{item.platform}</Text>
          </View>

          <View style={styles.quantityControl}>
            <Pressable
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(item.id, -1)}
            >
              <Text style={styles.quantityButtonText}>−</Text>
            </Pressable>
            <Text style={styles.quantityText}>{item.quantity}</Text>
            <Pressable
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(item.id, 1)}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.priceSection}>
          <Pressable
            style={styles.deleteButton}
            onPress={() => handleRemoveItem(item.id)}
          >
            <Ionicons name="trash-outline" size={16} color="#e74c3c" />
          </Pressable>

          <View style={styles.priceContainer}>
            {item.discountPercent > 0 && (
              <>
                <Text style={styles.originalPrice}>${item.originalPrice}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>
                    -{item.discountPercent}%
                  </Text>
                </View>
              </>
            )}
            <Text style={styles.discountedPrice}>${discountedPrice}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Ionicons name="cart-outline" size={24} color="#fff" />
            <View>
              <Text style={styles.title}>Shopping Cart</Text>
              <Text style={styles.itemCount}>{items.length} items</Text>
            </View>
          </View>
        </View>

        {/* Cart Items List */}
        <FlatList
          data={items}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          style={styles.cartList}
        />

        {/* Order Summary */}
        <View style={styles.orderSummary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax (10%)</Text>
            <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Checkout Button */}
        <Pressable
          style={[styles.checkoutButton, isLoading && styles.buttonLoading]}
          onPress={handleCheckout}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.checkoutButtonText}>Processing...</Text>
            </>
          ) : (
            <>
              <Ionicons name="lock-closed-outline" size={18} color="#fff" />
              <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
            </>
          )}
        </Pressable>
      </View>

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
  container: {
    flex: 1,
    backgroundColor: "#0f1117",
    paddingBottom: 90,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomColor: "#1a1f2e",
    borderBottomWidth: 1,
  },
  headerTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#f6f8ff",
  },
  itemCount: {
    fontSize: 12,
    color: "#7b8d9d",
    marginTop: 2,
  },
  cartList: {
    flex: 1,
    paddingHorizontal: 20,
    marginVertical: 16,
  },
  cartItemContainer: {
    flexDirection: "row",
    gap: 12,
    paddingBottom: 16,
    borderBottomColor: "#303649",
    borderBottomWidth: 1,
    alignItems: "flex-start",
  },
  itemImage: {
    width: 72,
    height: 90,
    borderRadius: 8,
    backgroundColor: "#1a1f2e",
  },
  itemDetailsContainer: {
    flex: 1,
    justifyContent: "space-between",
    height: 90,
  },
  itemInfo: {
    gap: 4,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#f6f8ff",
  },
  itemPlatform: {
    fontSize: 14,
    color: "#7b8d9d",
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  quantityButton: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: "#303649",
    alignItems: "center",
    justifyContent: "center",
  },
  quantityButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f6f8ff",
  },
  quantityText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f6f8ff",
    width: 24,
    textAlign: "center",
  },
  priceSection: {
    height: 90,
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  deleteButton: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  priceContainer: {
    alignItems: "flex-end",
    gap: 2,
  },
  originalPrice: {
    fontSize: 12,
    color: "#f6f8ff",
    textDecorationLine: "line-through",
    opacity: 0.7,
  },
  discountBadge: {
    backgroundColor: "rgba(0, 212, 75, 0.5)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    fontSize: 12,
    fontWeight: "300",
    color: "#f6f8ff",
  },
  discountedPrice: {
    fontSize: 18,
    fontWeight: "300",
    color: "#f6f8ff",
  },
  orderSummary: {
    marginHorizontal: 20,
    padding: 24,
    backgroundColor: "#1a1f2e",
    borderRadius: 16,
    gap: 12,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
    color: "#7b8d9d",
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 14,
    color: "#cbd4f1",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#303649",
    marginVertical: 4,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#f6f8ff",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#f6f8ff",
  },
  checkoutButton: {
    marginHorizontal: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#1D61E7",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonLoading: {
    opacity: 0.7,
  },
  checkoutButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
});
