import { act, renderHook } from '@testing-library/react-native';
import React from 'react';
import { CartContext, CartProvider } from '../src/context/CartContext';

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;

function useCart() {
  return React.useContext(CartContext);
}

describe('CartContext', () => {
  const sampleItem = {
    id: 'game-1',
    title: 'Pixel Quest',
    price: 19.99,
    platform: 'Windows',
    image: 'https://example.com/img.png',
    discountPercent: 0,
  };

  test('starts with empty cart', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.cartItems).toEqual([]);
    expect(result.current.cartTotal).toBe(0);
  });

  test('addToCart adds item with quantity 1', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleItem);
    });

    expect(result.current.cartItems).toHaveLength(1);
    expect(result.current.cartItems[0].title).toBe('Pixel Quest');
    expect(result.current.cartItems[0].quantity).toBe(1);
    expect(result.current.cartItems[0].originalPrice).toBe(19.99);
  });

  test('addToCart same id increments quantity', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleItem);
    });
    act(() => {
      result.current.addToCart(sampleItem);
    });

    expect(result.current.cartItems).toHaveLength(1);
    expect(result.current.cartItems[0].quantity).toBe(2);
  });

  test('addToCart with no id is a no-op', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({ title: 'No ID' });
    });

    expect(result.current.cartItems).toHaveLength(0);
  });

  test('updateCartQuantity increases and decreases', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleItem);
    });
    act(() => {
      result.current.updateCartQuantity('game-1', 2);
    });

    expect(result.current.cartItems[0].quantity).toBe(3);

    act(() => {
      result.current.updateCartQuantity('game-1', -1);
    });

    expect(result.current.cartItems[0].quantity).toBe(2);
  });

  test('updateCartQuantity clamps to 1', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleItem);
    });
    act(() => {
      result.current.updateCartQuantity('game-1', -5);
    });

    expect(result.current.cartItems[0].quantity).toBe(1);
  });

  test('removeFromCart removes correct item', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleItem);
      result.current.addToCart({ ...sampleItem, id: 'game-2', title: 'Neon Rush' });
    });

    act(() => {
      result.current.removeFromCart('game-1');
    });

    expect(result.current.cartItems).toHaveLength(1);
    expect(result.current.cartItems[0].id).toBe('game-2');
  });

  test('clearCart empties all items', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleItem);
      result.current.addToCart({ ...sampleItem, id: 'game-2' });
    });

    act(() => {
      result.current.clearCart();
    });

    expect(result.current.cartItems).toHaveLength(0);
    expect(result.current.cartTotal).toBe(0);
  });

  test('cartTotal calculates with discount', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({
        id: 'game-disc',
        title: 'Discounted',
        price: 20,
        discountPercent: 25,
      });
    });

    // 20 * (1 - 0.25) = 15
    expect(result.current.cartTotal).toBeCloseTo(15, 2);
  });

  test('cartTotal handles zero price', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({
        id: 'free-demo',
        title: 'Free Demo',
        price: 0,
      });
    });

    expect(result.current.cartTotal).toBe(0);
  });

  test('cartTotal sums multiple items with quantity', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({ id: 'a', title: 'A', price: 10 });
      result.current.addToCart({ id: 'b', title: 'B', price: 5, discountPercent: 20 });
    });

    act(() => {
      result.current.updateCartQuantity('a', 1); // qty 2
    });

    // A: 10 * 2 = 20, B: 5 * 0.8 * 1 = 4 → total 24
    expect(result.current.cartTotal).toBeCloseTo(24, 2);
  });
});
