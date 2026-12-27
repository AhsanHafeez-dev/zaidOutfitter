"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { CartItem } from "@/lib/types";

interface ShopState {
  cart: CartItem[];
  cartOpen: boolean;
  searchOpen: boolean;
  lastAddedName: string | null;
  addItem: (item: Omit<CartItem, "key" | "quantity">, quantity?: number, maxStock?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      cartOpen: false,
      searchOpen: false,
      lastAddedName: null,
      addItem: (item, quantity = 1, maxStock = 99) =>
        set((state) => {
          const key = `${item.productId}::${item.variantId}`;
          const existing = state.cart.find((l) => l.key === key);
          const nextQty = Math.min(maxStock, (existing?.quantity ?? 0) + quantity);
          if (nextQty <= 0) return state;
          const line: CartItem = { ...item, key, quantity: nextQty };
          return {
            cart: existing ? state.cart.map((l) => (l.key === key ? line : l)) : [...state.cart, line],
            cartOpen: true,
            lastAddedName: item.name,
          };
        }),
      setQuantity: (key, quantity) =>
        set((state) => ({
          cart: quantity <= 0
            ? state.cart.filter((l) => l.key !== key)
            : state.cart.map((l) => (l.key === key ? { ...l, quantity: Math.min(20, Math.floor(quantity)) } : l)),
        })),
      removeItem: (key) => set((state) => ({ cart: state.cart.filter((l) => l.key !== key) })), 
      clearCart: () => set({ cart: [] }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
    }),
    {
      name: "apex-shop-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ cart: s.cart }),
    }
  )
);

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export function cartCount(cart: CartItem[]) { return cart.reduce((n, l) => n + l.quantity, 0); }
export function cartSubtotal(cart: CartItem[]) { return cart.reduce((n, l) => n + l.unitPrice * l.quantity, 0); }
