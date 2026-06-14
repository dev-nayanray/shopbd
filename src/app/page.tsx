'use client';

import { useEffect, Suspense, lazy, Component, type ReactNode, type ErrorInfo } from 'react';
import { AuthModal } from '@/components/storefront/AuthModal';
import { CartDrawer } from '@/components/storefront/CartDrawer';
import Footer from '@/components/storefront/Footer';
import Header from '@/components/storefront/Header';
import SearchModal from '@/components/storefront/SearchModal';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';

// ============ DYNAMIC IMPORTS - CODE SPLITTING ============
// Each major section is lazy-loaded to reduce initial bundle size from ~4MB to ~200KB

// Storefront - loaded on demand
const HomePage = lazy(() => import('@/components/storefront/HomePage'));
const ShopPage = lazy(() => import('@/components/storefront/ShopPage'));
const ProductDetailPage = lazy(() => import('@/components/storefront/ProductDetailPage'));
const CheckoutPage = lazy(() => import('@/components/storefront/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const CustomerDashboard = lazy(() => import('@/components/storefront/CustomerDashboard').then(m => ({ default: m.CustomerDashboard })));
const CustomerSupport = lazy(() => import('@/components/storefront/CustomerSupport').then(m => ({ default: m.CustomerSupport })));
const VendorStorePage = lazy(() => import('@/components/storefront/VendorStorePage').then(m => ({ default: m.VendorStorePage })));

// Admin & Vendor - loaded only when entering those views
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout').then(m => ({ default: m.AdminLayout })));
const VendorLayout = lazy(() => import('@/components/vendor/VendorLayout').then(m => ({ default: m.VendorLayout })));

// ============ ERROR BOUNDARY ============

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ShopBD] Component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/30 mx-auto">
              <svg className="size-8 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">
              {this.state.error?.message || 'An unexpected error occurred while loading this section.'}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                useUIStore.getState().navigate('home');
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============ LOADING SKELETON ============

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-amber-600" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
      </div>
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

// ============ MAIN APP ============

export default function Home() {
  const currentView = useUIStore((s) => s.currentView);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const { user, isAuthenticated, login } = useAuthStore();

  // Auto-login demo user on first visit (only once)
  useEffect(() => {
    if (!isAuthenticated) {
      login('customer@shopbd.com', 'password123').catch(() => {
        // Silently fail - user can login manually
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch cart when user changes
  useEffect(() => {
    if (user?.id) {
      fetchCart(user.id);
    }
  }, [fetchCart, user?.id]);

  // Render the current view with Suspense boundaries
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
      <main className="flex-1">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            {renderView()}
          </Suspense>
        </ErrorBoundary>
      </main>
      {isStorefront && <Footer />}

      {/* Global Overlays */}
      <CartDrawer />
      <SearchModal />
      <AuthModal />
    </div>
  );
}
