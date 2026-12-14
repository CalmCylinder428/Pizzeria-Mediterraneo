import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { CartItem, Product, ProductSize } from '../types';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, size: ProductSize) => void;
  removeItem: (productId: string, sizeId: string) => void;
  updateQuantity: (productId: string, sizeId: string, quantity: number) => void;
  clearCart: () => void;
  notes: string;
  setNotes: (notes: string) => void;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

const NOTES_STORAGE_KEY = 'pizzeria-mediterraneo-notes';
const CART_STORAGE_KEY = 'pizzeria-mediterraneo-cart';

function loadCart(): CartItem[] {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartItem =>
      typeof item?.product?.id === 'string' && typeof item?.size?.id === 'string'
      && Number.isFinite(item?.size?.price) && Number.isInteger(item.quantity)
      && item.quantity >= 1
    ).slice(0, 40).map(item => ({ ...item, quantity: Math.min(item.quantity, 30) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  const [notes, setNotes] = useState(() => {
    try { return (localStorage.getItem(NOTES_STORAGE_KEY) ?? '').slice(0, 500); }
    catch { return ''; }
  });

  useEffect(() => {
    try { localStorage.setItem(NOTES_STORAGE_KEY, notes); } catch { /* Cart remains usable in memory. */ }
  }, [notes]);

  useEffect(() => {
    try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items)); } catch { /* Cart remains usable in memory. */ }
  }, [items]);

  const addItem = useCallback((product: Product, size: ProductSize) => {
    setItems(prev => {
      const existing = prev.find(
        item => item.product.id === product.id && item.size.id === size.id
      );
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id && item.size.id === size.id
            ? { ...item, quantity: Math.min(item.quantity + 1, 30) }
            : item
        );
      }
      if (prev.length >= 40) return prev;
      return [...prev, { product, size, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((productId: string, sizeId: string) => {
    setItems(prev => prev.filter(
      item => !(item.product.id === productId && item.size.id === sizeId)
    ));
  }, []);

  const updateQuantity = useCallback((productId: string, sizeId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, sizeId);
      return;
    }
    setItems(prev => prev.map(item =>
      item.product.id === productId && item.size.id === sizeId
        ? { ...item, quantity: Math.min(quantity, 30) }
        : item
    ));
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setNotes('');
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.size.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, notes, setNotes, itemCount, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
