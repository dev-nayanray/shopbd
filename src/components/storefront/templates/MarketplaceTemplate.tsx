'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Zap,
  ChevronLeft,
  ChevronRight,
  Star,
  Store,
  Users,
  Shield,
  Truck,
  Package,
  Mail,
  Award,
  TrendingUp,
  BadgeCheck,
  Clock,
  ShoppingCart,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useCallback, useRef } from 'react';
import ProductCard from '@/components/storefront/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatPriceShort,
  getProductImage,
  CATEGORY_ICONS,
} from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Product, Category, Brand } from '@/types';

// ============ TYPES ============

interface VendorData {
  id: string;
  storeName: string;
  storeSlug: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  rating: number;
  totalReviews: number;
  totalProducts: number;
  totalSales: number;
  verifiedAt: string | null;
  status: string;
}

interface FlashDealData {
  id: string;
  productId: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  maxQuantity: number | null;
  soldQuantity: number;
  isActive: boolean;
  product?: Product;
  discountedPrice?: number;
}

interface TestimonialData {
  id: string;
  name: string;
  avatar: string;
  role: string;
  company: string;
  rating: number;
  comment: string;
}

// ============ HERO SLIDES ============

const heroSlides = [
  {
    title: 'Your Marketplace, Your Way',
    subtitle:
      'Shop from 100+ trusted vendors or start selling today. The best marketplace in Bangladesh.',
    cta1: 'Start Shopping',
    cta2: 'Become a Seller',
    gradient: 'from-emerald-700 via-teal-600 to-cyan-700',
  },
  {
    title: 'Mega Vendor Sale - Up to 60% Off',
    subtitle:
      'Top vendors offering exclusive deals. Quality products from verified sellers across Bangladesh.',
    cta1: 'Shop Deals',
    cta2: 'Browse Vendors',
    gradient: 'from-teal-700 via-emerald-600 to-green-700',
  },
  {
    title: 'Sell on ShopBD Marketplace',
    subtitle:
      'Join 100+ successful vendors. Zero setup fees, powerful tools, and millions of customers waiting.',
    cta1: 'Start Selling',
    cta2: 'Learn More',
    gradient: 'from-cyan-700 via-teal-600 to-emerald-700',
  },
];

// ============ DEAL ZONES ============

const dealZones = [
  {
    title: 'Electronics',
    emoji: '💻',
    gradient: 'from-cyan-500 to-blue-600',
    bgGradient: 'from-cyan-50 to-blue-50 dark:from-cyan-950/30 dark:to-blue-950/30',
    border: 'border-cyan-200 dark:border-cyan-800',
    tag: 'Up to 40% Off',
    links: ['Smartphones', 'Laptops', 'Accessories'],
  },
  {
    title: 'Fashion',
    emoji: '👗',
    gradient: 'from-rose-500 to-pink-600',
    bgGradient: 'from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30',
    border: 'border-rose-200 dark:border-rose-800',
    tag: 'Up to 55% Off',
    links: ["Women's", "Men's", 'Kids'],
  },
  {
    title: 'Home & Living',
    emoji: '🏠',
    gradient: 'from-amber-500 to-orange-600',
    bgGradient: 'from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30',
    border: 'border-amber-200 dark:border-amber-800',
    tag: 'Up to 35% Off',
    links: ['Furniture', 'Decor', 'Kitchen'],
  },
];

// ============ COMMUNITY STATS ============

const communityStats = [
  { icon: Store, label: 'Active Vendors', value: '100+', color: 'text-emerald-600 dark:text-emerald-400' },
  { icon: Package, label: 'Products Listed', value: '50K+', color: 'text-teal-600 dark:text-teal-400' },
  { icon: Users, label: 'Happy Customers', value: '200K+', color: 'text-cyan-600 dark:text-cyan-400' },
  { icon: Truck, label: 'Orders Delivered', value: '1M+', color: 'text-orange-500' },
];

// ============ TRUST BADGES ============

const trustBadges = [
  { icon: Shield, label: 'Verified Sellers', color: 'text-emerald-600 dark:text-emerald-400' },
  { icon: Truck, label: 'Fast Delivery', color: 'text-teal-600 dark:text-teal-400' },
  { icon: BadgeCheck, label: 'Authentic Products', color: 'text-cyan-600 dark:text-cyan-400' },
  { icon: Award, label: 'Best Prices', color: 'text-orange-500' },
];

// ============ ANIMATION VARIANTS ============

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// ============ SECTION HEADER ============

function SectionHeader({
  title,
  subtitle,
  badge,
  badgeColor = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          {badge && (
            <Badge className={`${badgeColor} text-xs font-semibold px-2.5 py-0.5 rounded-full border-0`}>
              {badge}
            </Badge>
          )}
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{title}</h2>
        </div>
        {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
      </div>
      {action && (
        <Button
          variant="ghost"
          className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 -mr-2"
          onClick={onAction}
        >
          {action}
          <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      )}
    </div>
  );
}

// ============ SKELETON LOADERS ============

function ProductSkeleton() {
  return (
    <Card className="overflow-hidden border-0 shadow-sm">
      <Skeleton className="aspect-square" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-5 w-20" />
      </div>
    </Card>
  );
}

function VendorSkeleton() {
  return (
    <Card className="p-5 border-0 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-3 w-3/4 mb-3" />
      <Skeleton className="h-9 w-full" />
    </Card>
  );
}

// ============ MAIN COMPONENT ============

export default function MarketplaceTemplate() {
  const viewVendor = useUIStore((s) => s.viewVendor);
  const viewCategory = useUIStore((s) => s.viewCategory);
  const navigate = useUIStore((s) => s.navigate);

  // ============ STATE ============
  const [currentSlide, setCurrentSlide] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vendors, setVendors] = useState<VendorData[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [flashDeals, setFlashDeals] = useState<FlashDealData[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // ============ LOADING STATES ============
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingFlashDeals, setLoadingFlashDeals] = useState(true);
  const [loadingBestSellers, setLoadingBestSellers] = useState(true);
  const [loadingNewArrivals, setLoadingNewArrivals] = useState(true);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);

  // ============ HERO SLIDER ============
  const slideIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startSlider = useCallback(() => {
    if (slideIntervalRef.current) clearInterval(slideIntervalRef.current);
    slideIntervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
  }, []);

  useEffect(() => {
    startSlider();
    return () => {
      if (slideIntervalRef.current) clearInterval(slideIntervalRef.current);
    };
  }, [startSlider]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    startSlider();
  };

  // ============ DATA FETCHING ============

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        const items = data.categories || data.data || data || [];
        setCategories(Array.isArray(items) ? items : []);
      })
      .catch(() => setCategories([]))
      .finally(() => setLoadingCategories(false));
  }, []);

  useEffect(() => {
    fetch('/api/vendors')
      .then((res) => res.json())
      .then((data) => {
        const items = data.vendors || data.data || data || [];
        setVendors(Array.isArray(items) ? items.slice(0, 4) : []);
      })
      .catch(() => setVendors([]))
      .finally(() => setLoadingVendors(false));
  }, []);

  useEffect(() => {
    fetch('/api/products?featured=true&limit=8')
      .then((res) => res.json())
      .then((data) => {
        const items = data.products || data.data || data || [];
        setFeaturedProducts(Array.isArray(items) ? items : []);
      })
      .catch(() => setFeaturedProducts([]))
      .finally(() => setLoadingFeatured(false));
  }, []);

  useEffect(() => {
    fetch('/api/flash-deals')
      .then((res) => res.json())
      .then((data) => {
        const items = data.flashDeals || data.deals || data.data || data || [];
        setFlashDeals(Array.isArray(items) ? items : []);
      })
      .catch(() => setFlashDeals([]))
      .finally(() => setLoadingFlashDeals(false));
  }, []);

  useEffect(() => {
    fetch('/api/products?bestSeller=true&limit=8')
      .then((res) => res.json())
      .then((data) => {
        const items = data.products || data.data || data || [];
        setBestSellers(Array.isArray(items) ? items : []);
      })
      .catch(() => setBestSellers([]))
      .finally(() => setLoadingBestSellers(false));
  }, []);

  useEffect(() => {
    fetch('/api/products?newArrival=true&limit=8')
      .then((res) => res.json())
      .then((data) => {
        const items = data.products || data.data || data || [];
        setNewArrivals(Array.isArray(items) ? items : []);
      })
      .catch(() => setNewArrivals([]))
      .finally(() => setLoadingNewArrivals(false));
  }, []);

  useEffect(() => {
    fetch('/api/brands')
      .then((res) => res.json())
      .then((data) => {
        const items = data.brands || data.data || data || [];
        setBrands(Array.isArray(items) ? items : []);
      })
      .catch(() => setBrands([]))
      .finally(() => setLoadingBrands(false));
  }, []);

  useEffect(() => {
    fetch('/api/cms/homepages')
      .then((res) => res.json())
      .then((data) => {
        const items = data.testimonials || data.data?.testimonials || data.data || [];
        setTestimonials(Array.isArray(items) ? items : []);
      })
      .catch(() => setTestimonials([]))
      .finally(() => setLoadingTestimonials(false));
  }, []);

  // ============ FLASH DEAL COUNTDOWN ============

  const getTimeRemaining = (endDate: string) => {
    const total = new Date(endDate).getTime() - Date.now();
    if (total <= 0) return { hours: 0, minutes: 0, seconds: 0, total: 0 };
    return {
      hours: Math.floor(total / (1000 * 60 * 60)),
      minutes: Math.floor((total / (1000 * 60)) % 60),
      seconds: Math.floor((total / 1000) % 60),
      total,
    };
  };

  const [flashTimers, setFlashTimers] = useState<Record<string, { hours: number; minutes: number; seconds: number }>>({});

  useEffect(() => {
    const updateTimers = () => {
      const timers: Record<string, { hours: number; minutes: number; seconds: number }> = {};
      flashDeals.forEach((deal) => {
        const remaining = getTimeRemaining(deal.endDate);
        timers[deal.id] = { hours: remaining.hours, minutes: remaining.minutes, seconds: remaining.seconds };
      });
      setFlashTimers(timers);
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, [flashDeals]);

  // ============ NEWSLETTER HANDLER ============

  const handleSubscribe = () => {
    if (email.trim() && email.includes('@')) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  // ============ RENDER HELPERS ============

  const renderStarRating = (rating: number, size = 'h-4 w-4') => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: full }).map((_, i) => (
          <Star key={`f-${i}`} className={`${size} fill-amber-400 text-amber-400`} />
        ))}
        {half && <Star key="h" className={`${size} fill-amber-400/50 text-amber-400`} />}
        {Array.from({ length: empty }).map((_, i) => (
          <Star key={`e-${i}`} className={`${size} text-gray-300 dark:text-gray-600`} />
        ))}
      </div>
    );
  };

  const getCategoryEmoji = (category: Category) => {
    const slug = category.slug?.toLowerCase() || '';
    for (const [key, emoji] of Object.entries(CATEGORY_ICONS)) {
      if (slug.includes(key) || slug.includes(key.split('-')[0])) return emoji;
    }
    return '🛍️';
  };

  // ============ NEW ARRIVALS SCROLL REFS ============

  const newArrivalsRef = useRef<HTMLDivElement>(null);

  const scrollNewArrivals = (direction: 'left' | 'right') => {
    if (newArrivalsRef.current) {
      const scrollAmount = 300;
      newArrivalsRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* ============================================================ */}
      {/* 1. HERO SECTION */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className={`bg-gradient-to-br ${heroSlides[currentSlide].gradient} relative`}
          >
            {/* Decorative Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute -top-10 -right-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"
              />
              <motion.div
                animate={{ y: [0, 15, 0], rotate: [0, -3, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute -bottom-20 -left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl"
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute top-1/4 right-1/4 w-4 h-4 bg-white/20 rounded-full"
              />
              <motion.div
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' as const, delay: 1 }}
                className="absolute bottom-1/3 left-1/3 w-3 h-3 bg-white/15 rounded-full"
              />
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' as const, delay: 0.5 }}
                className="absolute top-1/2 right-1/3 w-2 h-2 bg-orange-300/30 rounded-full"
              />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 relative z-10">
              <div className="max-w-3xl">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <Badge className="bg-white/20 text-white border-white/30 mb-4 text-sm px-3 py-1 rounded-full backdrop-blur-sm">
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    Multi-Vendor Marketplace
                  </Badge>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="text-3xl sm:text-4xl lg:text-6xl font-extrabold text-white mb-4 sm:mb-6 leading-tight"
                >
                  {heroSlides[currentSlide].title}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="text-base sm:text-lg lg:text-xl text-white/90 mb-8 sm:mb-10 max-w-2xl leading-relaxed"
                >
                  {heroSlides[currentSlide].subtitle}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="flex flex-col sm:flex-row gap-3 sm:gap-4"
                >
                  <Button
                    size="lg"
                    className="bg-white text-emerald-700 hover:bg-gray-100 font-bold text-base px-8 h-12 rounded-xl shadow-lg shadow-black/10"
                    onClick={() => navigate('shop')}
                  >
                    {heroSlides[currentSlide].cta1}
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-2 border-white/40 text-white hover:bg-white/10 font-bold text-base px-8 h-12 rounded-xl backdrop-blur-sm"
                    onClick={() => navigate('home')}
                  >
                    <Store className="h-5 w-5 mr-2" />
                    {heroSlides[currentSlide].cta2}
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Slide Indicators */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? 'w-8 bg-white'
                      : 'w-2.5 bg-white/40 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Community Stats Strip */}
      <section className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {communityStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 justify-center sm:justify-start"
              >
                <div className={`p-2 rounded-lg bg-gray-50 dark:bg-gray-800 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. DEAL ZONES */}
      {/* ============================================================ */}
      <section className="bg-gray-50/50 dark:bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Deal Zones"
            subtitle="Explore the hottest deals across top categories"
            badge="🔥 Hot Deals"
            badgeColor="bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {dealZones.map((zone, i) => (
              <motion.div
                key={zone.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                className={`bg-gradient-to-br ${zone.bgGradient} rounded-2xl border ${zone.border} p-5 sm:p-6 cursor-pointer relative overflow-hidden group`}
              >
                {/* Decorative circle */}
                <div className={`absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br ${zone.gradient} rounded-full opacity-10 group-hover:opacity-20 transition-opacity`} />

                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">{zone.emoji}</span>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-lg">{zone.title}</h3>
                      <Badge className={`bg-gradient-to-r ${zone.gradient} text-white text-xs font-bold border-0`}>
                        {zone.tag}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {zone.links.map((link) => (
                      <span
                        key={link}
                        className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/60 dark:bg-gray-800/60 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition-colors"
                      >
                        {link}
                      </span>
                    ))}
                  </div>

                  <Button
                    variant="ghost"
                    className={`text-sm font-semibold ${zone.gradient.includes('cyan') ? 'text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 hover:bg-cyan-50 dark:hover:bg-cyan-950/30' : zone.gradient.includes('rose') ? 'text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30' : 'text-amber-600 dark:text-amber-400 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30'} -ml-2`}
                  >
                    Shop Now
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. CATEGORY MEGAMENU */}
      {/* ============================================================ */}
      <section className="bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Browse Categories"
            subtitle="Find what you need from our wide range of categories"
            badge="🏷️ Categories"
            badgeColor="bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300"
            action="View All"
            onAction={() => navigate('shop')}
          />

          {loadingCategories ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <Card key={i} className="p-4 border-0 shadow-sm">
                  <Skeleton className="h-10 w-10 rounded-xl mx-auto mb-2" />
                  <Skeleton className="h-4 w-20 mx-auto mb-1" />
                  <Skeleton className="h-3 w-12 mx-auto" />
                </Card>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
            >
              {categories.slice(0, 10).map((category) => (
                <motion.div
                  key={category.id}
                  variants={staggerItem}
                  whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                >
                  <Card
                    className="p-4 border-0 shadow-sm hover:shadow-md cursor-pointer transition-shadow bg-gradient-to-br from-white to-emerald-50/30 dark:from-gray-900 dark:to-emerald-950/10 group"
                    onClick={() => viewCategory(category.slug)}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                        {getCategoryEmoji(category)}
                      </div>
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-1 truncate">
                        {category.name}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {category._count?.products ?? 0} Products
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {Object.entries(CATEGORY_ICONS).slice(0, 10).map(([key, emoji]) => (
                <Card
                  key={key}
                  className="p-4 border-0 shadow-sm hover:shadow-md cursor-pointer transition-shadow bg-gradient-to-br from-white to-emerald-50/30 dark:from-gray-900 dark:to-emerald-950/10 group"
                  onClick={() => viewCategory(key)}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{emoji}</div>
                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-1 capitalize">
                      {key.replace(/-/g, ' ')}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Shop Now</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. VENDOR SPOTLIGHT */}
      {/* ============================================================ */}
      <section className="bg-emerald-50/30 dark:bg-emerald-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Vendor Spotlight"
            subtitle="Meet our top-rated sellers and their amazing stores"
            badge="🏪 Featured Sellers"
            badgeColor="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            action="All Vendors"
            onAction={() => navigate('home')}
          />

          {loadingVendors ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <VendorSkeleton key={i} />
              ))}
            </div>
          ) : vendors.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
            >
              {vendors.map((vendor) => (
                <motion.div
                  key={vendor.id}
                  variants={staggerItem}
                  whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                >
                  <Card className="p-5 border-0 shadow-sm hover:shadow-lg transition-shadow bg-white dark:bg-gray-900 h-full flex flex-col">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="relative">
                        {vendor.logo && vendor.logo.startsWith('http') ? (
                          <Image
                            src={vendor.logo}
                            alt={vendor.storeName}
                            width={48}
                            height={48}
                            className="rounded-full object-cover h-12 w-12"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-lg">
                            {vendor.storeName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        {vendor.verifiedAt && (
                          <div className="absolute -bottom-0.5 -right-0.5 bg-emerald-500 rounded-full p-0.5">
                            <BadgeCheck className="h-3.5 w-3.5 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-gray-900 dark:text-white truncate text-sm">
                            {vendor.storeName}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          {renderStarRating(vendor.rating, 'h-3 w-3')}
                          <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                            ({vendor.totalReviews})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {vendor.verifiedAt && (
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-[10px] px-2 py-0 border-0">
                          <BadgeCheck className="h-2.5 w-2.5 mr-0.5" />
                          Verified
                        </Badge>
                      )}
                      {vendor.totalSales > 50 && (
                        <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 text-[10px] px-2 py-0 border-0">
                          <TrendingUp className="h-2.5 w-2.5 mr-0.5" />
                          Top Seller
                        </Badge>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 flex-1">
                      {vendor.description || `Welcome to ${vendor.storeName}! Browse our amazing collection of quality products.`}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Package className="h-3 w-3" />
                        {vendor.totalProducts} Products
                      </span>
                      <span className="flex items-center gap-1">
                        <ShoppingCart className="h-3 w-3" />
                        {vendor.totalSales} Sales
                      </span>
                    </div>

                    {/* CTA */}
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm h-9 rounded-lg"
                      onClick={() => viewVendor(vendor.id)}
                    >
                      <Store className="h-4 w-4 mr-1.5" />
                      Visit Store
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {['Tech World BD', 'Fashion Hub', 'Home Essentials', 'Gadget Zone'].map((name, i) => (
                <Card
                  key={i}
                  className="p-5 border-0 shadow-sm hover:shadow-lg transition-shadow bg-white dark:bg-gray-900 group cursor-pointer"
                  onClick={() => navigate('shop')}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-lg">
                      {name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm">{name}</h3>
                      <div className="flex items-center gap-1 mt-0.5">
                        {renderStarRating(4.5 - i * 0.3, 'h-3 w-3')}
                        <span className="text-xs text-gray-500 ml-1">({120 - i * 25})</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 text-[10px] px-2 py-0 border-0">
                      <BadgeCheck className="h-2.5 w-2.5 mr-0.5" />
                      Verified
                    </Badge>
                    <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 text-[10px] px-2 py-0 border-0">
                      <TrendingUp className="h-2.5 w-2.5 mr-0.5" />
                      Top Seller
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                    Discover amazing products from {name}, one of our trusted marketplace vendors.
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
                    <span className="flex items-center gap-1">
                      <Package className="h-3 w-3" />
                      {50 + i * 15} Products
                    </span>
                    <span className="flex items-center gap-1">
                      <ShoppingCart className="h-3 w-3" />
                      {200 + i * 50} Sales
                    </span>
                  </div>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm h-9 rounded-lg">
                    <Store className="h-4 w-4 mr-1.5" />
                    Visit Store
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. FEATURED PRODUCTS */}
      {/* ============================================================ */}
      <section className="bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Featured Products"
            subtitle="Hand-picked by our vendors, just for you"
            badge="⭐ Featured"
            badgeColor="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
            action="View All"
            onAction={() => navigate('shop')}
          />

          {loadingFeatured ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
            >
              {featuredProducts.map((product) => (
                <motion.div key={product.id} variants={staggerItem}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No featured products yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. FLASH DEALS */}
      {/* ============================================================ */}
      <section className="bg-gradient-to-r from-orange-50 via-amber-50 to-emerald-50 dark:from-orange-950/20 dark:via-amber-950/20 dark:to-emerald-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Flash Deals"
            subtitle="Hurry up! These deals won't last long"
            badge="⚡ Flash Sale"
            badgeColor="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
            action="All Deals"
            onAction={() => navigate('shop')}
          />

          {loadingFlashDeals ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : flashDeals.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {flashDeals.slice(0, 8).map((deal) => {
                const timer = flashTimers[deal.id] || { hours: 0, minutes: 0, seconds: 0 };
                const soldPercent = deal.maxQuantity
                  ? Math.min((deal.soldQuantity / deal.maxQuantity) * 100, 100)
                  : 0;
                const product = deal.product;
                const discountedPrice = deal.discountedPrice || (product ? product.price * (1 - deal.discountPercent / 100) : 0);

                return (
                  <motion.div
                    key={deal.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                  >
                    <Card className="overflow-hidden border-0 shadow-sm hover:shadow-lg transition-shadow bg-white dark:bg-gray-900">
                      {/* Countdown Bar */}
                      <div className="bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 p-2 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-white text-xs font-bold">
                          <Clock className="h-3.5 w-3.5" />
                          <span>
                            {String(timer.hours).padStart(2, '0')}:
                            {String(timer.minutes).padStart(2, '0')}:
                            {String(timer.seconds).padStart(2, '0')}
                          </span>
                        </div>
                      </div>

                      {/* Product Image */}
                      {product && (
                        <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
                          <Image
                            src={getProductImage(product.mainImage, product.images, product.name.length)}
                            alt={product.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                          <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold border-0">
                            -{deal.discountPercent}%
                          </Badge>
                        </div>
                      )}

                      <div className="p-3">
                        {product && (
                          <>
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1 mb-1">
                              {product.name}
                            </h3>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {formatPriceShort(discountedPrice)}
                              </span>
                              {product.comparePrice && (
                                <span className="text-xs text-gray-400 line-through">
                                  {formatPriceShort(product.comparePrice)}
                                </span>
                              )}
                            </div>
                          </>
                        )}

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400">
                            <span>{deal.soldQuantity} sold</span>
                            <span>{deal.maxQuantity ? `${deal.maxQuantity - deal.soldQuantity} left` : 'Limited'}</span>
                          </div>
                          <Progress
                            value={soldPercent || 60}
                            className="h-2 bg-gray-100 dark:bg-gray-800 [&>div]:bg-gradient-to-r [&>div]:from-orange-500 [&>div]:to-red-500"
                          />
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Zap className="h-12 w-12 text-orange-300 dark:text-orange-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No flash deals running right now. Stay tuned!</p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. BEST SELLERS */}
      {/* ============================================================ */}
      <section className="bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Best Sellers"
            subtitle="Our most popular products loved by thousands"
            badge="🏆 Best Selling"
            badgeColor="bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
            action="View All"
            onAction={() => navigate('shop')}
          />

          {loadingBestSellers ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : bestSellers.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
            >
              {bestSellers.map((product) => (
                <motion.div key={product.id} variants={staggerItem}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-12">
              <TrendingUp className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Best sellers are being updated. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. NEW ARRIVALS */}
      {/* ============================================================ */}
      <section className="bg-emerald-50/30 dark:bg-emerald-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex items-end justify-between mb-6">
            <SectionHeader
              title="New Arrivals"
              subtitle="Fresh products added by our vendors"
              badge="🆕 Just In"
              badgeColor="bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300"
            />
            <div className="hidden sm:flex gap-2 ml-4">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-full border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                onClick={() => scrollNewArrivals('left')}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-full border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                onClick={() => scrollNewArrivals('right')}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {loadingNewArrivals ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : newArrivals.length > 0 ? (
            <div
              ref={newArrivalsRef}
              className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-emerald-200 dark:scrollbar-thumb-emerald-800 scrollbar-track-transparent"
              style={{ scrollbarWidth: 'thin' }}
            >
              {newArrivals.map((product) => (
                <div key={product.id} className="min-w-[200px] sm:min-w-[240px] flex-shrink-0">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Sparkles className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">New arrivals coming soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 9. BRAND SHOWCASE */}
      {/* ============================================================ */}
      <section className="bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Popular Brands"
            subtitle="Shop from your favorite brands on our marketplace"
            badge="🏷️ Brands"
            badgeColor="bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300"
            action="All Brands"
            onAction={() => navigate('shop')}
          />

          {loadingBrands ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="p-4 border-0 shadow-sm">
                  <Skeleton className="h-12 w-12 rounded-xl mx-auto mb-2" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </Card>
              ))}
            </div>
          ) : brands.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4"
            >
              {brands.slice(0, 12).map((brand, i) => {
                const gradients = [
                  'from-emerald-400 to-teal-500',
                  'from-cyan-400 to-blue-500',
                  'from-orange-400 to-amber-500',
                  'from-rose-400 to-pink-500',
                  'from-violet-400 to-purple-500',
                  'from-teal-400 to-green-500',
                ];
                const gradient = gradients[i % gradients.length];

                return (
                  <motion.div
                    key={brand.id}
                    variants={staggerItem}
                    whileHover={{ y: -4, scale: 1.02, transition: { type: 'spring', stiffness: 300 } }}
                  >
                    <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer text-center group bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-800/50">
                      <div className="flex items-center justify-center mb-2">
                        {brand.logo && brand.logo.startsWith('http') ? (
                          <Image
                            src={brand.logo}
                            alt={brand.name}
                            width={48}
                            height={48}
                            className="h-12 w-12 rounded-xl object-contain"
                          />
                        ) : (
                          <div
                            className={`h-12 w-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-xl shadow-sm`}
                          >
                            {brand.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {brand.name}
                      </h3>
                      {brand._count?.products !== undefined && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {brand._count.products} Products
                        </p>
                      )}
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4"
            >
              {['Samsung', 'Apple', 'Sony', 'Nike', 'Adidas', 'LG'].map((name, i) => {
                const gradients = [
                  'from-emerald-400 to-teal-500',
                  'from-cyan-400 to-blue-500',
                  'from-orange-400 to-amber-500',
                  'from-rose-400 to-pink-500',
                  'from-violet-400 to-purple-500',
                  'from-teal-400 to-green-500',
                ];
                return (
                  <motion.div
                    key={name}
                    variants={staggerItem}
                    whileHover={{ y: -4, scale: 1.02, transition: { type: 'spring', stiffness: 300 } }}
                  >
                    <Card className="p-4 border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer text-center group bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-800/50">
                      <div
                        className={`h-12 w-12 rounded-xl bg-gradient-to-br ${gradients[i]} flex items-center justify-center text-white font-bold text-xl shadow-sm mx-auto mb-2`}
                      >
                        {name.charAt(0)}
                      </div>
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {name}
                      </h3>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 10. BUYER REVIEWS / TESTIMONIALS */}
      {/* ============================================================ */}
      <section className="bg-emerald-50/30 dark:bg-emerald-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <SectionHeader
            title="Buyer Reviews"
            subtitle="What our customers and vendors say about ShopBD Marketplace"
            badge="💬 Testimonials"
            badgeColor="bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300"
          />

          {loadingTestimonials ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-5 border-0 shadow-sm">
                  <Skeleton className="h-4 w-24 mb-3" />
                  <Skeleton className="h-3 w-full mb-2" />
                  <Skeleton className="h-3 w-3/4 mb-4" />
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </Card>
              ))}
            </div>
          ) : testimonials.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
            >
              {testimonials.slice(0, 6).map((testimonial) => {
                const colors = [
                  'from-emerald-500 to-teal-500',
                  'from-cyan-500 to-blue-500',
                  'from-orange-500 to-amber-500',
                ];
                const colorIndex = testimonials.indexOf(testimonial) % colors.length;

                return (
                  <motion.div
                    key={testimonial.id}
                    variants={staggerItem}
                    whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                  >
                    <Card className="p-5 border-0 shadow-sm hover:shadow-lg transition-shadow bg-white dark:bg-gray-900 h-full flex flex-col">
                      {/* Stars */}
                      <div className="flex items-center gap-0.5 mb-3">
                        {renderStarRating(testimonial.rating)}
                      </div>

                      {/* Quote */}
                      <div className="relative mb-4 flex-1">
                        <span className="absolute -top-2 -left-1 text-4xl text-emerald-100 dark:text-emerald-900/50 font-serif leading-none">
                          &ldquo;
                        </span>
                        <p className="text-sm text-gray-700 dark:text-gray-300 pl-4 italic leading-relaxed">
                          {testimonial.comment}
                        </p>
                      </div>

                      {/* Author */}
                      <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                        {testimonial.avatar && testimonial.avatar.startsWith('http') ? (
                          <Image
                            src={testimonial.avatar}
                            alt={testimonial.name}
                            width={36}
                            height={36}
                            className="rounded-full object-cover h-9 w-9"
                          />
                        ) : (
                          <div
                            className={`h-9 w-9 rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white font-bold text-sm`}
                          >
                            {testimonial.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{testimonial.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {testimonial.role}
                            {testimonial.company && (
                              <span className="text-emerald-600 dark:text-emerald-400"> @ {testimonial.company}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[
                {
                  name: 'Rahim Ahmed',
                  role: 'Verified Buyer',
                  company: 'Dhaka',
                  rating: 5,
                  comment:
                    'ShopBD Marketplace has completely changed how I shop online. The variety of vendors means I always find exactly what I need at the best prices!',
                },
                {
                  name: 'Fatima Begum',
                  role: 'Vendor',
                  company: 'Fashion Hub',
                  rating: 5,
                  comment:
                    'As a vendor, the platform has been incredible for growing my business. The tools and support are top-notch, and I have reached customers I never could before.',
                },
                {
                  name: 'Kamal Hossain',
                  role: 'Verified Buyer',
                  company: 'Chittagong',
                  rating: 4,
                  comment:
                    'Fast delivery, authentic products, and amazing deals. I love the flash sales and the vendor verification gives me confidence in every purchase.',
                },
              ].map((t, i) => {
                const colors = [
                  'from-emerald-500 to-teal-500',
                  'from-cyan-500 to-blue-500',
                  'from-orange-500 to-amber-500',
                ];
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300 } }}
                  >
                    <Card className="p-5 border-0 shadow-sm hover:shadow-lg transition-shadow bg-white dark:bg-gray-900 h-full flex flex-col">
                      <div className="flex items-center gap-0.5 mb-3">{renderStarRating(t.rating)}</div>
                      <div className="relative mb-4 flex-1">
                        <span className="absolute -top-2 -left-1 text-4xl text-emerald-100 dark:text-emerald-900/50 font-serif leading-none">
                          &ldquo;
                        </span>
                        <p className="text-sm text-gray-700 dark:text-gray-300 pl-4 italic leading-relaxed">
                          {t.comment}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                        <div
                          className={`h-9 w-9 rounded-full bg-gradient-to-br ${colors[i]} flex items-center justify-center text-white font-bold text-sm`}
                        >
                          {t.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{t.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {t.role}
                            {t.company && (
                              <span className="text-emerald-600 dark:text-emerald-400"> @ {t.company}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* TRUST BADGES */}
      {/* ============================================================ */}
      <section className="bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {trustBadges.map((badge, i) => (
              <motion.div
                key={badge.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 justify-center"
              >
                <div className={`p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 ${badge.color}`}>
                  <badge.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{badge.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 11. NEWSLETTER */}
      {/* ============================================================ */}
      <section className="bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-700 relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' as const }}
            className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full"
          />
          <motion.div
            animate={{ rotate: [360, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' as const }}
            className="absolute -bottom-16 -left-16 w-48 h-48 bg-white/5 rounded-full"
          />
          <div className="absolute top-1/4 right-1/4 w-3 h-3 bg-white/10 rounded-full" />
          <div className="absolute bottom-1/3 left-1/4 w-2 h-2 bg-orange-300/20 rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="bg-white/20 text-white border-white/30 mb-4 text-sm px-3 py-1 rounded-full backdrop-blur-sm">
                <Mail className="h-3.5 w-3.5 mr-1.5" />
                Stay Updated
              </Badge>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-3">
                Join the ShopBD Marketplace Community
              </h2>
              <p className="text-white/80 text-sm sm:text-base mb-8 leading-relaxed">
                Get exclusive deals, new vendor announcements, and marketplace updates delivered to your inbox.
                Be the first to know about flash sales and special offers!
              </p>

              {subscribed ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3"
                >
                  <ThumbsUp className="h-5 w-5 text-white" />
                  <span className="text-white font-semibold">You&apos;re subscribed! Welcome aboard.</span>
                </motion.div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
                    className="h-12 rounded-xl bg-white/20 backdrop-blur-sm border-white/30 text-white placeholder:text-white/60 focus:ring-white/50 focus:border-white/50"
                  />
                  <Button
                    onClick={handleSubscribe}
                    className="h-12 px-6 rounded-xl bg-white text-emerald-700 hover:bg-gray-100 font-bold shadow-lg shadow-black/10 shrink-0"
                  >
                    Subscribe
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </div>
              )}

              <p className="text-white/50 text-xs mt-4">
                Join 200,000+ subscribers. No spam, unsubscribe anytime.
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
