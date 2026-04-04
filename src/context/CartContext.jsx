import React, { createContext, useState } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [isCartModalVisible, setIsCartModalVisible] = useState(false);

  const openCart = () => setIsCartModalVisible(true);
  const closeCart = () => setIsCartModalVisible(false);

  return (
    <CartContext.Provider value={{ isCartModalVisible, openCart, closeCart }}>
      {children}
    </CartContext.Provider>
  );
}
