import { createContext, useCallback, useMemo, useState } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [isCartModalVisible, setIsCartModalVisible] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState(
    "Order placed successfully!",
  );
  const [cartItems, setCartItems] = useState([]);

  const openCart = useCallback(() => setIsCartModalVisible(true), []);
  const closeCart = useCallback(() => setIsCartModalVisible(false), []);

  const addToCart = useCallback((item) => {
    if (!item?.id) return;

    setCartItems((prevItems) => {
      const existingItem = prevItems.find(
        (cartItem) => cartItem.id === item.id,
      );

      if (existingItem) {
        return prevItems.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        );
      }

      return [
        ...prevItems,
        {
          id: item.id,
          title: item.title,
          platform: item.platform || "Windows",
          image: item.image,
          originalPrice: Number(item.price) || 0,
          discountPercent: Number(item.discountPercent) || 0,
          quantity: 1,
        },
      ];
    });
  }, []);

  const updateCartQuantity = useCallback((itemId, change) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item,
      ),
    );
  }, []);

  const removeFromCart = useCallback((itemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const showSuccessNotification = useCallback(
    (message = "Order placed successfully!") => {
      setNotificationMessage(message);
      setShowNotification(true);
    },
    [],
  );

  const hideNotification = useCallback(() => setShowNotification(false), []);

  const cartTotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const price = item.originalPrice * (1 - (item.discountPercent || 0) / 100);
        return sum + price * item.quantity;
      }, 0),
    [cartItems],
  );

  const value = useMemo(
    () => ({
      isCartModalVisible,
      cartItems,
      cartTotal,
      openCart,
      closeCart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      showNotification,
      hideNotification,
      showSuccessNotification,
      notificationMessage,
    }),
    [
      isCartModalVisible,
      cartItems,
      cartTotal,
      openCart,
      closeCart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      showNotification,
      hideNotification,
      showSuccessNotification,
      notificationMessage,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
