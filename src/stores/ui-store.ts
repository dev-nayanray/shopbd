import { create } from 'zustand';
import type { ViewMode } from '@/types';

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
  | 'marketing-referrals'
  | 'marketing-loyalty'
  | 'marketing-affiliates'
  | 'marketing-email-campaigns'
  | 'marketing-push'
  | 'blog'
  | 'reviews'
  | 'support'
  | 'support-tickets'
  | 'support-faq'
  | 'support-knowledge-base'
  | 'support-chat'
  | 'settings'
  | 'vendors'
  | 'vendors-all'
  | 'vendors-approvals'
  | 'vendors-commissions'
  | 'inventory'
  | 'inventory-warehouses'
  | 'inventory-logs'
  | 'inventory-adjustments'
  | 'inventory-purchase-orders'
  | 'inventory-alerts'
  | 'payments'
  | 'payments-transactions'
  | 'payments-refunds'
  | 'payments-webhooks'
  | 'shipping'
  | 'shipping-shipments'
  | 'shipping-tracking'
  | 'cms'
  | 'cms-pages'
  | 'cms-banners'
  | 'cms-sliders'
  | 'cms-menus'
  | 'cms-blocks'
  | 'ai'
  | 'ai-description'
  | 'ai-seo'
  | 'ai-tags'
  | 'ai-analysis'
  | 'ai-forecast'
  | 'security'
  | 'security-audit'
  | 'security-events'
  | 'security-login-monitor';

export type VendorSection =
  | 'dashboard'
  | 'products'
  | 'products-all'
  | 'products-add'
  | 'orders'
  | 'analytics'
  | 'earnings'
  | 'withdrawals'
  | 'reviews'
  | 'settings';

interface UIStore {
  currentView: ViewMode;
  selectedProductSlug: string | null;
  selectedCategorySlug: string | null;
  selectedVendorId: string | null;
  selectedOrderId: string | null;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot-password';
  searchQuery: string;
  adminSection: AdminSection;
  vendorSection: VendorSection;

  // Actions
  navigate: (view: ViewMode, data?: Record<string, string>) => void;
  viewProduct: (slug: string) => void;
  viewCategory: (slug: string) => void;
  viewVendor: (id: string) => void;
  viewOrder: (id: string) => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleSearch: () => void;
  closeSearch: () => void;
  openAuthModal: (tab?: 'login' | 'register' | 'forgot-password') => void;
  closeAuthModal: () => void;
  setSearchQuery: (query: string) => void;
  setAdminSection: (section: AdminSection) => void;
  setVendorSection: (section: VendorSection) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  currentView: 'home',
  selectedProductSlug: null,
  selectedCategorySlug: null,
  selectedVendorId: null,
  selectedOrderId: null,
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isAuthModalOpen: false,
  authModalTab: 'login',
  searchQuery: '',
  adminSection: 'dashboard',
  vendorSection: 'dashboard',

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

  viewVendor: (id: string) => {
    set({ currentView: 'vendor', selectedVendorId: id, isMobileMenuOpen: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewOrder: (id: string) => {
    set({ selectedOrderId: id });
  },

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  closeSearch: () => set({ isSearchOpen: false }),
  openAuthModal: (tab = 'login') => set({ isAuthModalOpen: true, authModalTab: tab }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setAdminSection: (section: AdminSection) => set({ adminSection: section }),
  setVendorSection: (section: VendorSection) => set({ vendorSection: section }),
}));
