import React, { createContext, useState } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [isCartModalVisible, setIsCartModalVisible] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState(
    "Order placed successfully!",
  );
  const [cartItems, setCartItems] = useState([]);

  const openCart = () => setIsCartModalVisible(true);
  const closeCart = () => setIsCartModalVisible(false);

  const addToCart = (item) => {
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
  };

  const updateCartQuantity = (itemId, change) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item,
      ),
    );
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  };

  const clearCart = () => setCartItems([]);

  const showSuccessNotification = (message = "Order placed successfully!") => {
    setNotificationMessage(message);
    setShowNotification(true);
  };

  const hideNotification = () => setShowNotification(false);

  return (
    <CartContext.Provider
      value={{
        isCartModalVisible,
        cartItems,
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
