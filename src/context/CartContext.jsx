import React, { createContext, useState } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [isCartModalVisible, setIsCartModalVisible] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState(
    "Order placed successfully!",
  );

  const openCart = () => setIsCartModalVisible(true);
  const closeCart = () => setIsCartModalVisible(false);

  const showSuccessNotification = (message = "Order placed successfully!") => {
    setNotificationMessage(message);
    setShowNotification(true);
  };

  const hideNotification = () => setShowNotification(false);

  return (
    <CartContext.Provider
      value={{
        isCartModalVisible,
        openCart,
        closeCart,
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
