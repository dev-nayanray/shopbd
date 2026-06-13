import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WishlistItem, Product } from '@/types';

interface WishlistStore {
  items: WishlistItem[];
  isLoading: boolean;
  
  fetchWishlist: (userId: string) => Promise<void>;
  addItem: (userId: string, productId: string) => Promise<void>;
  removeItem: (userId: string, productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      fetchWishlist: async (userId: string) => {
        set({ isLoading: true });
        try {
          const res = await fetch(`/api/wishlist?userId=${userId}`);
          const data = await res.json();
          if (data.items) {
            set({ items: data.items, isLoading: false });
          }
        } catch (error) {
          console.error('Failed to fetch wishlist:', error);
          set({ isLoading: false });
        }
      },

      addItem: async (userId: string, productId: string) => {
        try {
          const res = await fetch('/api/wishlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, productId }),
          });
          const data = await res.json();
          if (data.items) {
            set({ items: data.items });
          }
        } catch (error) {
          console.error('Failed to add to wishlist:', error);
        }
      },

      removeItem: async (userId: string, productId: string) => {
        try {
          const res = await fetch(`/api/wishlist?userId=${userId}&productId=${productId}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (data.items) {
            set({ items: data.items });
          }
        } catch (error) {
          console.error('Failed to remove from wishlist:', error);
        }
      },

      isInWishlist: (productId: string) => {
        return get().items.some((item) => item.productId === productId);
      },
    }),
    {
      name: 'wishlist-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
