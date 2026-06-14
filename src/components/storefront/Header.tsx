'use client';

import {
  ShoppingBag, Heart, Search, Menu, X, Sun, Moon, User, ChevronDown,
  MapPin, Phone, Mail, LogOut, Package, Settings, Globe, LayoutDashboard, Headphones, LayoutGrid
} from 'lucide-react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Category } from '@/types';

export default function Header() {
  const { theme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ products: any[]; categories: any[] } | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimeout = useRef<NodeJS.Timeout | undefined>(undefined);

  const cartItemCount = useCartStore((s) => s.getItemCount());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    closeMobileMenu();
  };
  const navigate = useUIStore((s) => s.navigate);
  const viewProduct = useUIStore((s) => s.viewProduct);
  const viewCategory = useUIStore((s) => s.viewCategory);
  const openAuthModal = useUIStore((s) => s.openAuthModal);
  const isMobileMenuOpen = useUIStore((s) => s.isMobileMenuOpen);
  const toggleMobileMenu = useUIStore((s) => s.toggleMobileMenu);
  const closeMobileMenu = useUIStore((s) => s.closeMobileMenu);
  const toggleTemplateSwitcher = useUIStore((s) => s.toggleTemplateSwitcher);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (searchQuery.length < 2) return;
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults(data);
      } catch {
        setSearchResults(null);
      }
    }, 300);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [searchQuery]);

  // Clear results when query is too short
  const effectiveSearchResults = searchQuery.length >= 2 ? searchResults : null;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('shop', { searchQuery: searchQuery.trim() });
      setSearchQuery('');
      setShowSearch(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Bar */}
      <div className="hidden md:block bg-gray-900 dark:bg-gray-950 text-gray-300 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-8">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> +880 1712-345678</span>
            <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> support@shopbd.com</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Dhaka, Bangladesh</span>
            <button className="flex items-center gap-1 hover:text-white transition-colors">
              <Globe className="h-3 w-3" /> EN
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className={`transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-md' : 'bg-white dark:bg-gray-900 shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Mobile Menu */}
            <Sheet open={isMobileMenuOpen} onOpenChange={(open) => { if (!open) closeMobileMenu(); else toggleMobileMenu(); }}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col h-full">
                  <div className="flex items-center gap-2 p-4 border-b">
                    <ShoppingBag className="h-6 w-6 text-amber-600" />
                    <span className="text-xl font-bold">ShopBD</span>
                  </div>
                  <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                    {[
                      { label: 'Home', view: 'home' as const },
                      { label: 'Shop', view: 'shop' as const },
                      { label: 'Flash Deals', view: 'shop' as const, data: { filter: 'deals' } },
                      { label: 'Blog', view: 'blog' as const },
                      { label: 'Support', view: 'support' as const },
                    ].map((item) => (
                      <button
                        key={item.label}
                        className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-sm font-medium transition-colors"
                        onClick={() => { navigate(item.view, item.data); closeMobileMenu(); }}
                      >
                        {item.label}
                      </button>
                    ))}
                    <button
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-sm font-medium transition-colors flex items-center gap-2"
                      onClick={() => { toggleTemplateSwitcher(); closeMobileMenu(); }}
                    >
                      <LayoutGrid className="h-4 w-4 text-amber-600" />
                      Switch Template
                    </button>
                    <div className="pt-2 pb-1">
                      <span className="px-3 text-xs font-semibold text-muted-foreground uppercase">Categories</span>
                    </div>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-sm transition-colors"
                        onClick={() => { viewCategory(cat.slug); closeMobileMenu(); }}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </nav>
                  <div className="border-t p-4">
                    {isAuthenticated && user ? (
                      <div className="space-y-1">
                        <p className="font-medium text-sm">{user.name}</p>
                        <button
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 text-sm transition-colors"
                          onClick={() => { navigate('customer'); closeMobileMenu(); }}
                        >
                          My Account
                        </button>
                        <button
                          className="w-full text-left px-3 py-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm transition-colors"
                          onClick={() => { handleLogout(); }}
                        >
                          Logout
                        </button>
                      </div>
                    ) : (
                      <Button className="w-full bg-amber-600 hover:bg-amber-700" onClick={() => { openAuthModal(); closeMobileMenu(); }}>
                        Sign In
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Logo */}
            <button
              className="flex items-center gap-2 shrink-0"
              onClick={() => navigate('home')}
            >
              <div className="bg-amber-600 rounded-lg p-1.5">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold hidden sm:block">ShopBD</span>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                className="px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                onClick={() => navigate('home')}
              >
                Home
              </button>
              <button
                className="px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                onClick={() => navigate('shop')}
              >
                Shop
              </button>

              {/* Categories Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors">
                  Categories <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  {categories.map((cat) => (
                    <DropdownMenuItem
                      key={cat.id}
                      onClick={() => viewCategory(cat.slug)}
                      className="cursor-pointer"
                    >
                      {cat.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                className="px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors text-amber-600 dark:text-amber-400"
                onClick={() => navigate('shop', { filter: 'deals' })}
              >
                Flash Deals
              </button>
              <button
                className="px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                onClick={() => navigate('blog')}
              >
                Blog
              </button>
              <button
                className="px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                onClick={() => navigate('support')}
              >
                Support
              </button>
              <button
                className="px-3 py-2 text-sm font-medium rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors flex items-center gap-1.5 text-amber-600 dark:text-amber-400"
                onClick={toggleTemplateSwitcher}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Templates
              </button>
            </nav>

            {/* Search */}
            <div ref={searchRef} className="flex-1 max-w-md relative hidden sm:block">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    className="pl-9 pr-4 h-9 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus-visible:ring-amber-500"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setShowSearch(true); }}
                    onFocus={() => setShowSearch(true)}
                  />
                </div>
              </form>
              {/* Search Dropdown */}
              {showSearch && effectiveSearchResults && (effectiveSearchResults.products?.length > 0 || effectiveSearchResults.categories?.length > 0) && (
                <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-gray-900 rounded-lg shadow-xl border z-50 max-h-80 overflow-y-auto">
                  {effectiveSearchResults.products?.length > 0 && (
                    <div className="p-2">
                      <p className="text-xs font-semibold text-muted-foreground px-2 py-1">Products</p>
                      {effectiveSearchResults.products.slice(0, 5).map((p: any) => (
                        <button
                          key={p.id}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-left"
                          onClick={() => { viewProduct(p.slug); setSearchQuery(''); setShowSearch(false); }}
                        >
                          <Search className="h-3 w-3 text-muted-foreground shrink-0" />
                          <span className="truncate">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {effectiveSearchResults.categories?.length > 0 && (
                    <div className="p-2 border-t">
                      <p className="text-xs font-semibold text-muted-foreground px-2 py-1">Categories</p>
                      {effectiveSearchResults.categories.slice(0, 3).map((c: any) => (
                        <button
                          key={c.id}
                          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-left"
                          onClick={() => { viewCategory(c.slug); setSearchQuery(''); setShowSearch(false); }}
                        >
                          <Search className="h-3 w-3 text-muted-foreground shrink-0" />
                          <span className="truncate">{c.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {/* Template Switcher */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTemplateSwitcher}
                title="Switch Homepage Template"
                className="relative group"
              >
                <LayoutGrid className="h-5 w-5" />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  Templates
                </span>
              </Button>

              {/* Mobile Search Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden"
                onClick={() => setShowSearch(!showSearch)}
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>

              {/* Wishlist */}
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => navigate('customer', { tab: 'wishlist' })}
              >
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 text-[10px] bg-amber-600 text-white border-0">
                    {wishlistCount}
                  </Badge>
                )}
              </Button>

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => navigate('cart')}
              >
                <ShoppingBag className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center p-0 text-[10px] bg-amber-600 text-white border-0">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>

              {/* User Menu */}
              {isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="hidden md:flex">
                      <div className="h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <User className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5">
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('customer')} className="cursor-pointer">
                      <Package className="h-4 w-4 mr-2" /> My Orders
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('customer', { tab: 'wishlist' })} className="cursor-pointer">
                      <Heart className="h-4 w-4 mr-2" /> Wishlist
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('customer', { tab: 'settings' })} className="cursor-pointer">
                      <Settings className="h-4 w-4 mr-2" /> Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('support')} className="cursor-pointer">
                      <Headphones className="h-4 w-4 mr-2" /> Support
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('admin')} className="cursor-pointer">
                      <LayoutDashboard className="h-4 w-4 mr-2" /> Admin Panel
                    </DropdownMenuItem>
                    {user?.vendorProfile && (
                      <DropdownMenuItem onClick={() => navigate('vendor-panel')} className="cursor-pointer">
                        <Package className="h-4 w-4 mr-2" /> Vendor Dashboard
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-500">
                      <LogOut className="h-4 w-4 mr-2" /> Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="default"
                  size="sm"
                  className="hidden md:flex bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={() => openAuthModal()}
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Search Bar */}
          {showSearch && (
            <div className="sm:hidden pb-3">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    className="pl-9 pr-4 h-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
