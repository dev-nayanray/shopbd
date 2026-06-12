import { create } from 'zustand';
import type { ViewMode, Product } from '@/types';

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'products-all'
  | 'products-add'
  | 'products-categories'
  | 'products-brands'
  | 'orders'
  | 'customers'
  | 'analytics'
  | 'marketing'
  | 'marketing-coupons'
  | 'marketing-flash-deals'
  | 'marketing-gift-cards'
  | 'blog'
  | 'reviews'
  | 'support'
  | 'settings';

interface UIStore {
  currentView: ViewMode;
  selectedProductSlug: string | null;
  selectedCategorySlug: string | null;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register';
  searchQuery: string;
  adminSection: AdminSection;

  // Actions
  navigate: (view: ViewMode, data?: Record<string, string>) => void;
  viewProduct: (slug: string) => void;
  viewCategory: (slug: string) => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleSearch: () => void;
  closeSearch: () => void;
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  setSearchQuery: (query: string) => void;
  setAdminSection: (section: AdminSection) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  currentView: 'home',
  selectedProductSlug: null,
  selectedCategorySlug: null,
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isAuthModalOpen: false,
  authModalTab: 'login',
  searchQuery: '',
  adminSection: 'dashboard',

  navigate: (view: ViewMode, data?: Record<string, string>) => {
    set({ 
      currentView: view, 
      isMobileMenuOpen: false,
      ...(data || {}),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewProduct: (slug: string) => {
    set({ currentView: 'product', selectedProductSlug: slug, isMobileMenuOpen: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewCategory: (slug: string) => {
    set({ currentView: 'shop', selectedCategorySlug: slug, isMobileMenuOpen: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  closeSearch: () => set({ isSearchOpen: false }),
  openAuthModal: (tab = 'login') => set({ isAuthModalOpen: true, authModalTab: tab }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setAdminSection: (section: AdminSection) => set({ adminSection: section }),
}));
