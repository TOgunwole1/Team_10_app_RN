import { Feather, Ionicons } from "@expo/vector-icons";
import { useContext } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "react-native-paper";
import { CartContext } from "../context/CartContext";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function CartModal({
  items = [],
  onCheckout = () => {},
  onQuantityChange = () => {},
  onRemoveItem = () => {},
  isLoading = false,
}) {
  const { isCartModalVisible, closeCart, showSuccessNotification } =
    useContext(CartContext);

  const handleCheckoutPress = async () => {
    await onCheckout();
    // After checkout completes
    setTimeout(() => {
      closeCart();
      showSuccessNotification("Thank you for your order!");
    }, 100);
  };

  const calculatePrice = (originalPrice, discountPercent) => {
    return originalPrice * (1 - discountPercent / 100);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const price = calculatePrice(item.originalPrice, item.discountPercent);
      return sum + price * item.quantity;
    }, 0);
  };

  const total = calculateTotal();

  const renderCartItem = ({ item }) => {
    const discountedPrice = calculatePrice(
      item.originalPrice,
      item.discountPercent,
    );
    const imageSource =
      typeof item.image === "string" ? { uri: item.image } : item.image;

    return (
      <View style={styles.cartItemCard}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image source={imageSource} style={styles.productImage} />
        </View>

        {/* Product Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.productTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => onRemoveItem(item.id)}
            >
              <Feather name="x" size={14} color="#f6f8ff" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity>
            <Text style={styles.viewDetailsText}>View details</Text>
          </TouchableOpacity>

          <View style={styles.priceRow}>
            <Text style={styles.currencySymbol}>$</Text>
            <Text style={styles.productPrice}>
              {discountedPrice.toFixed(2)}
            </Text>
            {item.discountPercent > 0 && (
              <Text style={styles.offerText}>{item.discountPercent}% Off</Text>
            )}
          </View>
        </View>

        {/* Quantity Controls */}
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={styles.qtyButton}
            onPress={() => onQuantityChange(item.id, 1)}
          >
            <Feather name="plus" size={14} color="#666" />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.qtyButton}
            onPress={() => onQuantityChange(item.id, -1)}
          >
            <Feather name="minus" size={14} color="#666" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isCartModalVisible}
      onRequestClose={closeCart}
    >
      <View style={styles.modalOverlay}>
        {/* Pressable backdrop to close when tapping outside */}
        <Pressable style={StyleSheet.absoluteFill} onPress={closeCart} />

        {/* The sliding cart container */}
        <View style={styles.bottomSheetContainer}>
          {/* Drag handle pill at the top */}
          <View style={styles.dragHandleContainer}>
            <View style={styles.dragHandle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Cart ({items.length})</Text>
            <TouchableOpacity onPress={closeCart}>
              <Feather name="x" size={24} color="#f6f8ff" />
            </TouchableOpacity>
          </View>

          {/* Cart Items List */}
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          {/* Footer with Total & Checkout */}
          <View style={styles.footer}>
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                <Text style={styles.totalCurrency}>$</Text>
                <Text style={styles.totalPrice}>{total.toFixed(2)}</Text>
              </View>
            </View>

            {Platform.OS === "android" ? (
              <Button
                mode="contained"
                icon="cart-outline"
                onPress={handleCheckoutPress}
                loading={isLoading}
                disabled={isLoading}
                style={styles.androidCheckoutButton}
              >
                Checkout
              </Button>
            ) : (
              <TouchableOpacity
                style={[
                  styles.checkoutButton,
                  isLoading && styles.checkoutDisabled,
                ]}
                onPress={handleCheckoutPress}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={styles.checkoutText}>Checkout</Text>
                    <View style={styles.checkoutIconContainer}>
                      <Ionicons name="cart-outline" size={16} color="#1D61E7" />
                    </View>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Modal & Bottom Sheet Styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  bottomSheetContainer: {
    backgroundColor: "#1a1f2e",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.85,
    paddingBottom: 20,
  },
  dragHandleContainer: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 5,
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: "#7b8d9d",
    borderRadius: 3,
  },

  // Header Styles
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomColor: "#0f1117",
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f6f8ff",
  },

  // List Content
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  // Cart Item Card
  cartItemCard: {
    flexDirection: "row",
    backgroundColor: "#0f1117",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
    borderColor: "#303649",
    borderWidth: 1,
  },
  imageContainer: {
    width: 60,
    height: 60,
    backgroundColor: "#303649",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  productImage: {
    width: 50,
    height: 50,
    resizeMode: "contain",
  },
  detailsContainer: {
    flex: 1,
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#f6f8ff",
    marginBottom: 4,
    flex: 1,
  },
  removeButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#303649",
    alignItems: "center",
    justifyContent: "center",
  },
  viewDetailsText: {
    fontSize: 11,
    color: "#7b8d9d",
    textDecorationLine: "underline",
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  currencySymbol: {
    fontSize: 10,
    fontWeight: "700",
    color: "#f6f8ff",
    marginRight: 2,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D61E7",
    marginRight: 8,
  },
  offerText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#00d44b",
  },

  // Quantity Container
  quantityContainer: {
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#303649",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginLeft: 10,
  },
  qtyButton: {
    backgroundColor: "#1a1f2e",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1D61E7",
    marginVertical: 6,
  },

  // Footer Styles
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    borderTopColor: "#303649",
    borderTopWidth: 1,
    paddingTop: 16,
  },
  totalContainer: {
    justifyContent: "center",
  },
  totalLabel: {
    fontSize: 13,
    color: "#7b8d9d",
    fontWeight: "600",
    marginBottom: 4,
  },
  totalCurrency: {
    fontSize: 14,
    fontWeight: "700",
    color: "#f6f8ff",
    marginTop: 2,
    marginRight: 2,
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1D61E7",
  },

  // Checkout Button
  checkoutButton: {
    flexDirection: "row",
    backgroundColor: "#1D61E7",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  checkoutDisabled: {
    opacity: 0.7,
  },
  checkoutText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginRight: 10,
  },
  checkoutIconContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 4,
  },
  androidCheckoutButton: {
    alignSelf: "stretch",
  },
});
