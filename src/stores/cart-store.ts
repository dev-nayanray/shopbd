import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product, ProductVariation } from '@/types';

interface CartStore {
  items: CartItem[];
  isLoading: boolean;
  isOpen: boolean;
  
  // Actions
  fetchCart: (userId: string) => Promise<void>;
  addItem: (userId: string, product: Product, variation?: ProductVariation | null, quantity?: number) => Promise<void>;
  removeItem: (userId: string, cartItemId: string) => Promise<void>;
  updateQuantity: (userId: string, cartItemId: string, quantity: number) => Promise<void>;
  clearCart: (userId: string) => Promise<void>;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  
  // Computed
  getItemCount: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isOpen: false,

      fetchCart: async (userId: string) => {
        set({ isLoading: true });
        try {
          const res = await fetch(`/api/cart?userId=${userId}`);
          const data = await res.json();
          if (data.items) {
            set({ items: data.items, isLoading: false });
          }
        } catch (error) {
          console.error('Failed to fetch cart:', error);
          set({ isLoading: false });
        }
      },

      addItem: async (userId: string, product: Product, variation?: ProductVariation | null, quantity = 1) => {
        try {
          const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId,
              productId: product.id,
              variationId: variation?.id || null,
              quantity,
            }),
          });
          const data = await res.json();
          if (data.items) {
            set({ items: data.items });
          }
        } catch (error) {
          console.error('Failed to add to cart:', error);
        }
      },

      removeItem: async (userId: string, cartItemId: string) => {
        try {
          const res = await fetch(`/api/cart?userId=${userId}&cartItemId=${cartItemId}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (data.items) {
            set({ items: data.items });
          }
        } catch (error) {
          console.error('Failed to remove from cart:', error);
        }
      },

      updateQuantity: async (userId: string, cartItemId: string, quantity: number) => {
        try {
          const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, cartItemId, quantity, action: 'update' }),
          });
          const data = await res.json();
          if (data.items) {
            set({ items: data.items });
          }
        } catch (error) {
          console.error('Failed to update cart:', error);
        }
      },

      clearCart: async (userId: string) => {
        try {
          const items = get().items;
          for (const item of items) {
            await fetch(`/api/cart?userId=${userId}&cartItemId=${item.id}`, { method: 'DELETE' });
          }
          set({ items: [] });
        } catch (error) {
          console.error('Failed to clear cart:', error);
        }
      },

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => {
          const price = item.variation?.price || item.product.price;
          return sum + price * item.quantity;
        }, 0);
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
