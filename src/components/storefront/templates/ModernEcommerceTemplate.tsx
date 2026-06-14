'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Zap,
  ChevronLeft,
  ChevronRight,
  Truck,
  Shield,
  RotateCcw,
  ShoppingBag,
  Star,
  Mail,
  CheckCircle,
  Gift,
  Percent,
  Bell,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, useCallback, useRef } from 'react';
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
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product, Category, Brand } from '@/types';

// ============ TYPES ============

interface FlashDealItem {
  id: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  maxQuantity: number | null;
  soldQuantity: number;
  soldPercentage: number;
  product: Product & { avgRating?: number; reviewCount?: number; discountPrice?: number };
}

interface Testimonial {
  id: string;
  name: string;
  avatar: string;
  role: string;
  company: string;
  rating: number;
  comment: string;
}

interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  gradient: string;
}

// ============ HERO SLIDES ============

const heroSlides = [
  {
    title: 'Discover Premium Products at Unbeatable Prices',
    subtitle:
      "Bangladesh's leading online store for electronics, fashion, home & living, and more. Quality products delivered to your doorstep.",
    cta1: 'Shop Now',
    cta2: 'View Deals',
    gradient: 'from-amber-600 via-orange-500 to-amber-700',
  },
  {
    title: 'Mega Electronics Sale - Up to 40% Off',
    subtitle:
      'Smartphones, laptops, gadgets and more. Top brands at the best prices in Bangladesh.',
    cta1: 'Shop Electronics',
    cta2: 'Browse All',
    gradient: 'from-orange-600 via-red-500 to-orange-700',
  },
  {
    title: 'New Fashion Collection Just Arrived',
    subtitle:
      'Explore the latest trends in fashion. Traditional & modern styles for everyone. Free delivery on orders over ৳2,000.',
    cta1: 'Explore Fashion',
    cta2: 'See New Arrivals',
    gradient: 'from-rose-600 via-pink-500 to-rose-700',
  },
];

// ============ FEATURES DATA ============

const features = [
  {
    icon: Truck,
    title: 'Free Delivery',
    desc: 'On orders over ৳2,000',
  },
  {
    icon: Shield,
    title: 'Secure Payment',
    desc: '100% secure checkout',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    desc: '7-day return policy',
  },
  {
    icon: ShoppingBag,
    title: 'Best Prices',
    desc: 'Guaranteed lowest price',
  },
];

// ============ ANIMATION VARIANTS ============

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: 'easeOut' as const },
};

const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.08 },
  },
};

const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

// ============ MAIN COMPONENT ============

export default function ModernEcommerceTemplate() {
  const user = useAuthStore((s) => s.user);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);
  const navigate = useUIStore((s) => s.navigate);

  useEffect(() => {
    if (user?.id) {
      fetchCart(user.id);
      fetchWishlist(user.id);
    }
  }, [user?.id, fetchCart, fetchWishlist]);

  // ============ DATA FETCHING ============

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [flashDeals, setFlashDeals] = useState<FlashDealItem[]>([]);
  const [flashDealsLoading, setFlashDealsLoading] = useState(true);

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);

  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [bestSellersLoading, setBestSellersLoading] = useState(true);

  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [newArrivalsLoading, setNewArrivalsLoading] = useState(true);

  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [promoBanners, setPromoBanners] = useState<PromoBanner[]>([]);
  const [cmsLoading, setCmsLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/categories');
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
        }
      } catch {
        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchFlashDeals() {
      try {
        const res = await fetch('/api/flash-deals');
        if (res.ok) {
          const data = await res.json();
          setFlashDeals(data.flashDeals || []);
        }
      } catch {
        setFlashDeals([]);
      } finally {
        setFlashDealsLoading(false);
      }
    }
    fetchFlashDeals();
  }, []);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch('/api/products?featured=true&limit=8');
        if (res.ok) {
          const data = await res.json();
          setFeaturedProducts(data.products || []);
        }
      } catch {
        setFeaturedProducts([]);
      } finally {
        setFeaturedLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  useEffect(() => {
    async function fetchBestSellers() {
      try {
        const res = await fetch('/api/products?bestSeller=true&limit=8');
        if (res.ok) {
          const data = await res.json();
          setBestSellers(data.products || []);
        }
      } catch {
        setBestSellers([]);
      } finally {
        setBestSellersLoading(false);
      }
    }
    fetchBestSellers();
  }, []);

  useEffect(() => {
    async function fetchNewArrivals() {
      try {
        const res = await fetch('/api/products?newArrival=true&limit=8');
        if (res.ok) {
          const data = await res.json();
          setNewArrivals(data.products || []);
        }
      } catch {
        setNewArrivals([]);
      } finally {
        setNewArrivalsLoading(false);
      }
    }
    fetchNewArrivals();
  }, []);

  useEffect(() => {
    async function fetchBrands() {
      try {
        const res = await fetch('/api/brands');
        if (res.ok) {
          const data = await res.json();
          setBrands(data.brands || []);
        }
      } catch {
        setBrands([]);
      } finally {
        setBrandsLoading(false);
      }
    }
    fetchBrands();
  }, []);

  useEffect(() => {
    async function fetchCmsData() {
      try {
        const res = await fetch('/api/cms/homepages');
        if (res.ok) {
          const data = await res.json();
          setTestimonials(data.testimonials || []);
          setPromoBanners(data.promoBanners || []);
        }
      } catch {
        setTestimonials([]);
        setPromoBanners([]);
      } finally {
        setCmsLoading(false);
      }
    }
    fetchCmsData();
  }, []);

  const handleNewsletterSubmit = useCallback(async () => {
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;
    setNewsletterStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      if (res.ok) {
        setNewsletterStatus('success');
        setNewsletterEmail('');
      } else {
        setNewsletterStatus('error');
      }
    } catch {
      setNewsletterStatus('error');
    }
  }, [newsletterEmail]);

  // ============ HERO SLIDER LOGIC ============

  const [currentSlide, setCurrentSlide] = useState(0);
  const slideIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoSlide = useCallback(() => {
    if (slideIntervalRef.current) clearInterval(slideIntervalRef.current);
    slideIntervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
  }, []);

  useEffect(() => {
    startAutoSlide();
    return () => {
      if (slideIntervalRef.current) clearInterval(slideIntervalRef.current);
    };
  }, [startAutoSlide]);

  const goToSlide = useCallback(
    (index: number) => {
      setCurrentSlide(index);
      startAutoSlide();
    },
    [startAutoSlide]
  );

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    startAutoSlide();
  }, [startAutoSlide]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    startAutoSlide();
  }, [startAutoSlide]);

  // ============ FLASH DEAL COUNTDOWN ============

  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (flashDeals.length === 0) return;
    const endDate = new Date(flashDeals[0].endDate);

    function updateCountdown() {
      const now = new Date();
      const diff = endDate.getTime() - now.getTime();
      if (diff <= 0) {
        setCountdown({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown({ hours, minutes, seconds });
    }

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [flashDeals]);

  // ============ TESTIMONIALS CAROUSEL ============

  const [testimonialPage, setTestimonialPage] = useState(0);
  const testimonialsPerPage = 3;
  const totalTestimonialPages = Math.ceil(testimonials.length / testimonialsPerPage);

  // ============ RENDER ============

  return (
    <div className="min-h-screen bg-white">
      {/* ====== 1. HERO SECTION ====== */}
      <section className="relative w-full h-[500px] sm:h-[550px] md:h-[600px] lg:h-[650px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.7, ease: 'easeInOut' as const }}
            className={`absolute inset-0 bg-gradient-to-br ${heroSlides[currentSlide].gradient}`}
          >
            {/* Decorative floating shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute top-[15%] right-[10%] w-32 h-32 md:w-48 md:h-48 rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
              />
              <motion.div
                animate={{ y: [0, 15, 0], rotate: [0, -5, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute bottom-[20%] right-[25%] w-24 h-24 md:w-36 md:h-36 rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
              />
              <motion.div
                animate={{ y: [0, -10, 0], x: [0, 10, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute top-[40%] left-[5%] w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/5 backdrop-blur-sm border border-white/10"
              />
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute top-[10%] left-[35%] w-16 h-16 md:w-24 md:h-24 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 rotate-12"
              />
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [0, 10, 0] }}
                transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' as const }}
                className="absolute bottom-[10%] left-[15%] w-12 h-12 md:w-20 md:h-20 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 -rotate-12"
              />
            </div>

            {/* Hero content */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="max-w-2xl"
              >
                <motion.h1
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  {heroSlides[currentSlide].title}
                </motion.h1>
                <motion.p
                  className="mt-4 md:mt-6 text-base sm:text-lg text-white/90 max-w-xl leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  {heroSlides[currentSlide].subtitle}
                </motion.p>
                <motion.div
                  className="mt-6 md:mt-8 flex flex-wrap gap-3 md:gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <Button
                    size="lg"
                    className="bg-white text-gray-900 hover:bg-white/90 font-bold rounded-full px-6 md:px-8 shadow-lg hover:shadow-xl transition-all duration-300"
                    onClick={() => navigate('shop')}
                  >
                    {heroSlides[currentSlide].cta1}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/40 text-white hover:bg-white/10 backdrop-blur-sm rounded-full px-6 md:px-8 font-semibold"
                    onClick={() => navigate('shop')}
                  >
                    {heroSlides[currentSlide].cta2}
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide navigation arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 md:h-12 md:w-12 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all duration-300"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 md:h-12 md:w-12 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all duration-300"
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
        </button>

        {/* Slide dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i === currentSlide ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ====== 2. FEATURES STRIP ====== */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={staggerItem}
                className="flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-xl hover:bg-gray-50 transition-colors duration-300 group"
              >
                <div className="flex-shrink-0 h-11 w-11 md:h-12 md:w-12 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center group-hover:from-amber-100 group-hover:to-orange-100 transition-colors duration-300">
                  <feature.icon className="h-5 w-5 md:h-6 md:w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm md:text-base text-gray-900">{feature.title}</h3>
                  <p className="text-xs md:text-sm text-gray-500">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ====== 3. CATEGORY SECTION ====== */}
      <section className="py-12 md:py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
              <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
                Shop by Category
              </span>
            </h2>
            <p className="mt-2 md:mt-3 text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
              Browse our wide range of categories and find exactly what you need
            </p>
          </motion.div>

          {categoriesLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-2xl" />
                  <Skeleton className="h-4 w-2/3 mx-auto" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6"
            >
              {categories.slice(0, 10).map((category) => (
                <motion.div key={category.id} variants={staggerItem}>
                  <Card
                    className="group cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all duration-300 bg-white overflow-hidden"
                    onClick={() => navigate('shop', { selectedCategorySlug: category.slug })}
                  >
                    <div className="p-4 md:p-6 flex flex-col items-center text-center">
                      <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center text-3xl md:text-4xl mb-3 md:mb-4 group-hover:scale-110 transition-transform duration-300">
                        {CATEGORY_ICONS[category.slug] || '🛍️'}
                      </div>
                      <h3 className="font-semibold text-sm md:text-base text-gray-900 group-hover:text-amber-600 transition-colors duration-300 line-clamp-1">
                        {category.name}
                      </h3>
                      {(category as Category & { productCount?: number }).productCount !== undefined && (
                        <p className="text-xs text-gray-400 mt-1">
                          {(category as Category & { productCount?: number }).productCount} Products
                        </p>
                      )}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* ====== 4. FLASH DEALS ====== */}
      {!flashDealsLoading && flashDeals.length > 0 && (
        <section className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div {...fadeUp} className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-10 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-8 w-8 rounded-lg bg-red-500 flex items-center justify-center">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold">
                    <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                      Flash Deals
                    </span>
                  </h2>
                </div>
                <p className="text-gray-500 text-sm md:text-base">Hurry up! Deals end soon</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500 font-medium">Ends in:</span>
                <div className="flex items-center gap-1.5">
                  {[
                    { value: countdown.hours, label: 'H' },
                    { value: countdown.minutes, label: 'M' },
                    { value: countdown.seconds, label: 'S' },
                  ].map((unit, i) => (
                    <div key={unit.label} className="flex items-center gap-1.5">
                      <div className="h-10 w-10 md:h-12 md:w-12 rounded-lg bg-gray-900 text-white flex items-center justify-center font-bold text-base md:text-lg">
                        {String(unit.value).padStart(2, '0')}
                      </div>
                      <span className="text-xs text-gray-400 font-medium">{unit.label}</span>
                      {i < 2 && <span className="text-gray-300 font-bold mx-0.5">:</span>}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent -mx-4 px-4 sm:mx-0 sm:px-0">
              {flashDeals.map((deal) => {
                const product = deal.product;
                const imageSrc = getProductImage(
                  product.mainImage,
                  product.images,
                  product.name.length
                );

                return (
                  <motion.div
                    key={deal.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="flex-shrink-0 w-[220px] sm:w-[250px] md:w-[280px]"
                  >
                    <Card className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer bg-white">
                      <div
                        className="relative aspect-square overflow-hidden bg-gray-100"
                        onClick={() => navigate('product', { selectedProductSlug: product.slug } as Record<string, string>)}
                      >
                        <Image
                          src={imageSrc}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="280px"
                        />
                        <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 text-white font-bold text-sm px-2.5 py-1">
                          -{deal.discountPercent}%
                        </Badge>
                      </div>
                      <div className="p-3 md:p-4 space-y-2">
                        <h3
                          className="font-medium text-sm line-clamp-2 min-h-[2.5rem] cursor-pointer hover:text-amber-600 transition-colors"
                          onClick={() => navigate('product', { selectedProductSlug: product.slug } as Record<string, string>)}
                        >
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg text-red-500">
                            {formatPriceShort(deal.product.discountPrice || deal.product.price)}
                          </span>
                          <span className="text-sm text-gray-400 line-through">
                            {formatPriceShort(deal.product.comparePrice || deal.product.price)}
                          </span>
                        </div>
                        {/* Sold progress */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>Sold: {deal.soldQuantity}</span>
                            <span>{deal.soldPercentage}%</span>
                          </div>
                          <Progress value={deal.soldPercentage} className="h-2 bg-red-100 [&>div]:bg-gradient-to-r [&>div]:from-red-500 [&>div]:to-orange-500" />
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Flash deals loading skeleton */}
      {flashDealsLoading && (
        <section className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 mb-8">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-8 w-48" />
            </div>
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-[280px]">
                  <Skeleton className="aspect-square rounded-xl" />
                  <div className="mt-3 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ====== 5. FEATURED PRODUCTS ====== */}
      <section className="py-12 md:py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
              <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
                Featured Products
              </span>
            </h2>
            <p className="mt-2 md:mt-3 text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
              Hand-picked selections just for you
            </p>
          </motion.div>

          {featuredLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
            >
              {featuredProducts.map((product) => (
                <motion.div key={product.id} variants={staggerItem}>
                  <ProductCard product={product as Product & { avgRating?: number; reviewCount?: number; discountPrice?: number }} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <ShoppingBag className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No featured products available yet</p>
            </div>
          )}

          {featuredProducts.length > 0 && (
            <div className="text-center mt-8 md:mt-10">
              <Button
                variant="outline"
                className="rounded-full px-8 border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300 transition-all duration-300"
                onClick={() => navigate('shop')}
              >
                View All Products
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ====== 6. PROMOTIONAL BANNERS ====== */}
      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6"
          >
            {(promoBanners.length >= 2 ? promoBanners.slice(0, 2) : [
              { id: '1', title: 'Summer Collection 2025', subtitle: 'Up to 50% off on selected items', cta: 'Shop Now', gradient: 'from-amber-500 to-orange-600' },
              { id: '2', title: 'Tech Week Sale', subtitle: 'Gadgets & electronics at best prices', cta: 'Explore', gradient: 'from-cyan-600 to-blue-700' },
            ]).map((banner) => (
              <motion.div key={banner.id} variants={staggerItem}>
                <div
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${banner.gradient} p-6 md:p-10 min-h-[200px] md:min-h-[250px] flex flex-col justify-between cursor-pointer group`}
                  onClick={() => navigate('shop')}
                >
                  {/* Decorative circles */}
                  <div className="absolute -top-8 -right-8 w-32 h-32 md:w-48 md:h-48 rounded-full bg-white/10 group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute -bottom-4 -left-4 w-24 h-24 md:w-36 md:h-36 rounded-full bg-white/5 group-hover:scale-110 transition-transform duration-500" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <Gift className="h-5 w-5 text-white/80" />
                      <span className="text-white/80 text-sm font-medium">Limited Offer</span>
                    </div>
                    <h3 className="text-xl md:text-2xl lg:text-3xl font-bold text-white mb-2">
                      {banner.title}
                    </h3>
                    <p className="text-white/80 text-sm md:text-base">{banner.subtitle}</p>
                  </div>
                  <div className="relative z-10 mt-4">
                    <Button className="bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 rounded-full px-6 font-semibold transition-all duration-300">
                      {banner.cta}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ====== 7. BEST SELLERS ====== */}
      <section className="py-12 md:py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
              <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
                Best Sellers
              </span>
            </h2>
            <p className="mt-2 md:mt-3 text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
              Our most popular products loved by thousands
            </p>
          </motion.div>

          {bestSellersLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))}
            </div>
          ) : bestSellers.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
            >
              {bestSellers.map((product) => (
                <motion.div key={product.id} variants={staggerItem}>
                  <ProductCard product={product as Product & { avgRating?: number; reviewCount?: number; discountPrice?: number }} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <ShoppingBag className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No best sellers available yet</p>
            </div>
          )}

          {bestSellers.length > 0 && (
            <div className="text-center mt-8 md:mt-10">
              <Button
                variant="outline"
                className="rounded-full px-8 border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300 transition-all duration-300"
                onClick={() => navigate('shop')}
              >
                View All Best Sellers
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ====== 8. NEW ARRIVALS ====== */}
      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="flex items-center justify-between mb-8 md:mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
                <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                  New Arrivals
                </span>
              </h2>
              <p className="mt-2 text-gray-500 text-sm md:text-base">Fresh products just added to our store</p>
            </div>
            <Button
              variant="outline"
              className="hidden sm:flex rounded-full border-emerald-200 text-emerald-600 hover:bg-emerald-50 transition-all duration-300"
              onClick={() => navigate('shop')}
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>

          {newArrivalsLoading ? (
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-[250px]">
                  <Skeleton className="aspect-square rounded-xl" />
                  <div className="mt-3 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : newArrivals.length > 0 ? (
            <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent -mx-4 px-4 sm:mx-0 sm:px-0">
              {newArrivals.map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3 }}
                  className="flex-shrink-0 w-[220px] sm:w-[250px] md:w-[280px]"
                >
                  <ProductCard product={product as Product & { avgRating?: number; reviewCount?: number; discountPrice?: number }} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Bell className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No new arrivals available yet</p>
            </div>
          )}

          <div className="text-center mt-6 sm:hidden">
            <Button
              variant="outline"
              className="rounded-full border-emerald-200 text-emerald-600 hover:bg-emerald-50"
              onClick={() => navigate('shop')}
            >
              View All New Arrivals
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ====== 9. BRAND SHOWCASE ====== */}
      <section className="py-12 md:py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
              <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
                Top Brands
              </span>
            </h2>
            <p className="mt-2 md:mt-3 text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
              Shop from the most trusted brands in Bangladesh
            </p>
          </motion.div>

          {brandsLoading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 md:gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/2] rounded-xl" />
              ))}
            </div>
          ) : brands.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, margin: '-50px' }}
              className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 md:gap-6"
            >
              {brands.slice(0, 12).map((brand) => {
                const brandLogo = brand.logo && brand.logo.startsWith('http')
                  ? brand.logo
                  : null;

                return (
                  <motion.div key={brand.id} variants={staggerItem}>
                    <Card className="group cursor-pointer border-0 shadow-sm hover:shadow-md transition-all duration-300 bg-white overflow-hidden">
                      <div className="p-4 md:p-5 flex flex-col items-center text-center">
                        <div className="h-12 w-full md:h-14 relative mb-2 flex items-center justify-center">
                          {brandLogo ? (
                            <Image
                              src={brandLogo}
                              alt={brand.name}
                              width={80}
                              height={40}
                              className="object-contain max-h-10 md:max-h-12 group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <span className="text-lg md:text-xl font-bold text-gray-400 group-hover:text-amber-600 transition-colors duration-300">
                              {brand.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <h3 className="font-medium text-xs md:text-sm text-gray-700 group-hover:text-amber-600 transition-colors duration-300 line-clamp-1">
                          {brand.name}
                        </h3>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No brands available yet</p>
            </div>
          )}
        </div>
      </section>

      {/* ====== 10. TESTIMONIALS ====== */}
      {testimonials.length > 0 && (
        <section className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div {...fadeUp} className="text-center mb-8 md:mb-12">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
                <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
                  What Our Customers Say
                </span>
              </h2>
              <p className="mt-2 md:mt-3 text-gray-500 text-sm md:text-base max-w-2xl mx-auto">
                Real reviews from real customers across Bangladesh
              </p>
            </motion.div>

            <div className="relative">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                {testimonials
                  .slice(
                    testimonialPage * testimonialsPerPage,
                    testimonialPage * testimonialsPerPage + testimonialsPerPage
                  )
                  .map((testimonial, idx) => (
                    <motion.div
                      key={testimonial.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.1 }}
                    >
                      <Card className="p-5 md:p-6 border-0 shadow-sm hover:shadow-md transition-all duration-300 bg-white h-full">
                        <div className="flex items-center gap-1 mb-3">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < testimonial.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-4 line-clamp-4">
                          &ldquo;{testimonial.comment}&rdquo;
                        </p>
                        <div className="flex items-center gap-3 mt-auto pt-3 border-t border-gray-100">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-lg">
                            {testimonial.avatar}
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm text-gray-900">{testimonial.name}</h4>
                            <p className="text-xs text-gray-500">
                              {testimonial.role} &middot; {testimonial.company}
                            </p>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
              </div>

              {totalTestimonialPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 rounded-full border-gray-200"
                    onClick={() =>
                      setTestimonialPage((prev) =>
                        prev === 0 ? totalTestimonialPages - 1 : prev - 1
                      )
                    }
                    aria-label="Previous testimonials"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalTestimonialPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setTestimonialPage(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          i === testimonialPage
                            ? 'w-6 bg-amber-500'
                            : 'w-2 bg-gray-300 hover:bg-gray-400'
                        }`}
                        aria-label={`Go to testimonial page ${i + 1}`}
                      />
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 rounded-full border-gray-200"
                    onClick={() =>
                      setTestimonialPage((prev) =>
                        prev === totalTestimonialPages - 1 ? 0 : prev + 1
                      )
                    }
                    aria-label="Next testimonials"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials loading skeleton */}
      {cmsLoading && (
        <section className="py-12 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <Skeleton className="h-8 w-64 mx-auto" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Skeleton key={j} className="h-4 w-4" />
                    ))}
                  </div>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4 mb-4" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div>
                      <Skeleton className="h-4 w-24 mb-1" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ====== 11. NEWSLETTER ====== */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-amber-600 via-orange-500 to-amber-700 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' as const }}
            className="absolute top-[10%] right-[5%] w-32 h-32 md:w-48 md:h-48 rounded-full bg-white/5"
          />
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' as const }}
            className="absolute bottom-[10%] left-[8%] w-24 h-24 md:w-36 md:h-36 rounded-full bg-white/5"
          />
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' as const }}
            className="absolute top-[30%] left-[40%] w-20 h-20 md:w-28 md:h-28 rounded-2xl bg-white/5 rotate-12"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            {...fadeUp}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-4 md:mb-6">
              <Mail className="h-4 w-4 text-white/80" />
              <span className="text-sm text-white/90 font-medium">Newsletter</span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 md:mb-4">
              Stay in the Loop
            </h2>
            <p className="text-white/80 text-sm md:text-base mb-6 md:mb-8 max-w-lg mx-auto">
              Subscribe to our newsletter and be the first to know about new products, exclusive deals, and special offers.
            </p>

            {/* Benefits list */}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6 md:mb-8">
              {[
                { icon: Percent, text: 'Exclusive Discounts' },
                { icon: Bell, text: 'Early Access' },
                { icon: Gift, text: 'Free Gifts' },
              ].map((benefit) => (
                <div key={benefit.text} className="flex items-center gap-1.5 text-white/80">
                  <benefit.icon className="h-4 w-4" />
                  <span className="text-xs md:text-sm font-medium">{benefit.text}</span>
                </div>
              ))}
            </div>

            {/* Email form */}
            {newsletterStatus === 'success' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-6 py-3"
              >
                <CheckCircle className="h-5 w-5 text-emerald-300" />
                <span className="text-white font-medium">Successfully subscribed!</span>
              </motion.div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleNewsletterSubmit()}
                  className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/50 rounded-full h-12 px-6 focus:border-white/40 focus:ring-white/20"
                />
                <Button
                  onClick={handleNewsletterSubmit}
                  disabled={newsletterStatus === 'loading'}
                  className="bg-white text-amber-700 hover:bg-white/90 font-bold rounded-full h-12 px-8 shadow-lg hover:shadow-xl transition-all duration-300 flex-shrink-0"
                >
                  {newsletterStatus === 'loading' ? (
                    <div className="h-5 w-5 border-2 border-amber-700/30 border-t-amber-700 rounded-full animate-spin" />
                  ) : (
                    <>
                      Subscribe
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            )}

            {newsletterStatus === 'error' && (
              <p className="mt-3 text-red-200 text-sm">
                Something went wrong. Please try again.
              </p>
            )}

            <p className="mt-4 text-white/50 text-xs">
              By subscribing, you agree to our Privacy Policy. Unsubscribe at any time.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
