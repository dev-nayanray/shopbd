'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/stores/ui-store';
import { useCartStore } from '@/stores/cart-store';
import { useAuthStore } from '@/stores/auth-store';

// Storefront
import Header from '@/components/storefront/Header';
import Footer from '@/components/storefront/Footer';
import HomePage from '@/components/storefront/HomePage';
import ShopPage from '@/components/storefront/ShopPage';
import ProductDetailPage from '@/components/storefront/ProductDetailPage';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import { CheckoutPage } from '@/components/storefront/CheckoutPage';
import { CustomerDashboard } from '@/components/storefront/CustomerDashboard';
import SearchModal from '@/components/storefront/SearchModal';
import { AuthModal } from '@/components/storefront/AuthModal';
import { CustomerSupport } from '@/components/storefront/CustomerSupport';
import { VendorStorePage } from '@/components/storefront/VendorStorePage';

// Admin
import { AdminLayout } from '@/components/admin/AdminLayout';

// Vendor
import { VendorLayout } from '@/components/vendor/VendorLayout';

export default function Home() {
  const currentView = useUIStore((s) => s.currentView);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const { user, isAuthenticated, login, fetchUser } = useAuthStore();

  // Auto-login demo user on first visit (for demo/development)
  useEffect(() => {
    if (!isAuthenticated) {
      login('customer@shopbd.com', 'password123');
    }
  }, [isAuthenticated, login]);

  // Fetch cart when user changes
  useEffect(() => {
    if (user?.id) {
      fetchCart(user.id);
    }
  }, [fetchCart, user?.id]);

  // Render the current view
  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <ShopPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'checkout':
      case 'cart':
        return <CheckoutPage />;
      case 'customer':
        return <CustomerDashboard />;
      case 'admin':
        return <AdminLayout />;
      case 'support':
        return <CustomerSupport />;
      case 'vendor':
        return <VendorStorePage />;
      case 'vendor-panel':
        return <VendorLayout />;
      case 'blog':
        return <BlogPlaceholder />;
      default:
        return <HomePage />;
    }
  };

  const isStorefront = currentView !== 'admin' && currentView !== 'vendor-panel';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {isStorefront && <Header />}
      <main className="flex-1">{renderView()}</main>
      {isStorefront && <Footer />}

      {/* Global Overlays */}
      <CartDrawer />
      <SearchModal />
      <AuthModal />
    </div>
  );
}

function BlogPlaceholder() {
  const navigate = useUIStore((s) => s.navigate);
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Blog Coming Soon</h1>
        <p className="text-muted-foreground mb-6">
          Our blog is being prepared with amazing content.
        </p>
        <button
          onClick={() => navigate('home')}
          className="text-amber-600 hover:text-amber-700 font-semibold"
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}
