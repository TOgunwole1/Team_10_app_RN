import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import BottomNav from "../../components/BottomNav";
import CartModal from "../../components/CartModal";
import SuccessModal from "../../components/SuccessModal";
import { CartContext } from "../../context/CartContext";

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
  const { role = "Customer" } = useLocalSearchParams();
  const { openCart, showNotification, hideNotification, notificationMessage } =
    useContext(CartContext);
  const [items, setItems] = useState(mockCartItems);
  const [isLoading, setIsLoading] = useState(false);

  // Open modal when screen loads
  useEffect(() => {
    openCart();
  }, [openCart]);

  const handleCheckout = async () => {
    setIsLoading(true);
    // Simulate loading for 1.5 seconds
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    // Don't navigate - the modal will handle showing the notification
  };

  const calculatePrice = (originalPrice, discountPercent) => {
    return originalPrice * (1 - discountPercent / 100);
  };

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

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.container}>
        {/* Background content (barely visible behind modal) */}
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Ionicons name="cart-outline" size={24} color="#fff" />
            <View>
              <Text style={styles.title}>Shopping Cart</Text>
              <Text style={styles.itemCount}>{items.length} items</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Cart Modal - displays over the background */}
      <CartModal
        items={items}
        onCheckout={handleCheckout}
        onQuantityChange={handleQuantityChange}
        onRemoveItem={handleRemoveItem}
        isLoading={isLoading}
      />

      {/* Success Modal */}
      <SuccessModal />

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
});
