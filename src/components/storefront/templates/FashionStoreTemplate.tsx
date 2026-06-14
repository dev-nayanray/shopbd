'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Star, Heart, ShoppingBag, Mail, Sparkles, Crown, Gem, Palette } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPriceShort, getProductImage, getDiscountPercent } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Product, Category, Brand } from '@/types';

// ─── Hero Slides Data ───
const heroSlides = [
  { title: 'Redefine Your Style', subtitle: 'Discover the latest fashion trends curated just for you. From traditional elegance to modern chic.', cta1: 'Shop Collection', cta2: 'Lookbook', gradient: 'from-rose-900 via-pink-800 to-rose-950' },
  { title: 'Summer Elegance 2025', subtitle: 'Light fabrics, bold prints, and timeless silhouettes. Your summer wardrobe starts here.', cta1: 'Explore Summer', cta2: 'New In', gradient: 'from-pink-900 via-rose-800 to-fuchsia-950' },
  { title: 'Traditional meets Modern', subtitle: 'Beautiful fusion of heritage craftsmanship and contemporary design. Exclusive collection.', cta1: 'View Collection', cta2: 'Best Sellers', gradient: 'from-fuchsia-900 via-purple-800 to-rose-900' },
];

// ─── Animation Variants ───
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

// ─── Section Heading Component ───
function SectionHeading({ label, title, subtitle, light = false }: { label?: string; title: string; subtitle?: string; light?: boolean }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      variants={fadeInUp}
      transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const }}
      className="text-center mb-12 md:mb-16"
    >
      {label && (
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.25em] uppercase mb-4 text-rose-600 dark:text-rose-400">
          <span className="w-8 h-px bg-amber-500" />
          {label}
          <span className="w-8 h-px bg-amber-500" />
        </span>
      )}
      <h2 className={`font-serif text-3xl md:text-4xl lg:text-5xl tracking-tight ${light ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base md:text-lg max-w-2xl mx-auto ${light ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'}`}>
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

// ─── Countdown Timer Hook ───
function useCountdown(targetDate: string) {
  const getDiff = () => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0 };
    return {
      hours: Math.floor(diff / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
    };
  };

  const [timeLeft, setTimeLeft] = useState(getDiff);
  const intervalRef = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft(getDiff());
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDate]);

  return timeLeft;
}

// ─── Countdown Box Component ───
function CountdownBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
        <span className="text-xl md:text-2xl font-bold text-white font-serif">{String(value).padStart(2, '0')}</span>
      </div>
      <span className="text-[10px] uppercase tracking-widest text-white/60 mt-1.5">{label}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════

export default function FashionStoreTemplate() {
  // ─── State ───
  const [currentSlide, setCurrentSlide] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<(Product & { avgRating?: number; reviewCount?: number; discountPrice?: number })[]>([]);
  const [newArrivals, setNewArrivals] = useState<(Product & { avgRating?: number; reviewCount?: number; discountPrice?: number })[]>([]);
  const [bestSellers, setBestSellers] = useState<(Product & { avgRating?: number; reviewCount?: number; discountPrice?: number })[]>([]);
  const [flashDeals, setFlashDeals] = useState<any[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const viewProduct = useUIStore((s) => s.viewProduct);
  const viewCategory = useUIStore((s) => s.viewCategory);
  const navigate = useUIStore((s) => s.navigate);

  // ─── Data Fetching ───
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [catRes, featRes, newArrRes, bestRes, flashRes, brandRes, cmsRes] = await Promise.allSettled([
          fetch('/api/categories'),
          fetch('/api/products?featured=true&limit=6'),
          fetch('/api/products?newArrival=true&limit=8'),
          fetch('/api/products?bestSeller=true&limit=4'),
          fetch('/api/flash-deals'),
          fetch('/api/brands'),
          fetch('/api/cms/homepages'),
        ]);

        if (catRes.status === 'fulfilled' && catRes.value.ok) {
          const data = await catRes.value.json();
          setCategories(Array.isArray(data) ? data : data.categories || data.data || []);
        }
        if (featRes.status === 'fulfilled' && featRes.value.ok) {
          const data = await featRes.value.json();
          setFeaturedProducts(Array.isArray(data) ? data : data.products || data.data || []);
        }
        if (newArrRes.status === 'fulfilled' && newArrRes.value.ok) {
          const data = await newArrRes.value.json();
          setNewArrivals(Array.isArray(data) ? data : data.products || data.data || []);
        }
        if (bestRes.status === 'fulfilled' && bestRes.value.ok) {
          const data = await bestRes.value.json();
          setBestSellers(Array.isArray(data) ? data : data.products || data.data || []);
        }
        if (flashRes.status === 'fulfilled' && flashRes.value.ok) {
          const data = await flashRes.value.json();
          setFlashDeals(Array.isArray(data) ? data : data.deals || data.data || []);
        }
        if (brandRes.status === 'fulfilled' && brandRes.value.ok) {
          const data = await brandRes.value.json();
          setBrands(Array.isArray(data) ? data : data.brands || data.data || []);
        }
        if (cmsRes.status === 'fulfilled' && cmsRes.value.ok) {
          const data = await cmsRes.value.json();
          const items = Array.isArray(data) ? data : data.data || [];
          if (items.length > 0 && items[0].testimonials) {
            setTestimonials(items[0].testimonials);
          }
        }
      } catch (err) {
        console.error('Error fetching fashion store data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // ─── Hero Auto-Rotation ───
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = useCallback(() => setCurrentSlide((p) => (p + 1) % heroSlides.length), []);
  const prevSlide = useCallback(() => setCurrentSlide((p) => (p - 1 + heroSlides.length) % heroSlides.length), []);

  // ─── New Arrival Scroll ───
  const newArrivalRef = useState<HTMLDivElement | null>(null);

  // ─── Newsletter Submit ───
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  // ─── Default Testimonials ───
  const defaultTestimonials = [
    { id: '1', name: 'Amara Rahman', role: 'Fashion Enthusiast', avatar: null, rating: 5, comment: 'Absolutely stunning collection! The quality of fabrics and attention to detail is remarkable. Every piece feels luxurious.' },
    { id: '2', name: 'Priya Sharma', role: 'Style Blogger', avatar: null, rating: 5, comment: 'This is my go-to destination for elegant fashion. The curated collections always inspire my next look.' },
    { id: '3', name: 'Fatima Khan', role: 'Interior Designer', avatar: null, rating: 4, comment: 'Beautiful blend of traditional and modern aesthetics. The customer service is as refined as the clothing.' },
  ];
  const displayTestimonials = testimonials.length > 0 ? testimonials : defaultTestimonials;

  // ═══════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">

      {/* ═══════════════════════════════════════════
          SECTION 1: HERO
          ═══════════════════════════════════════════ */}
      <section className="relative h-[85vh] md:h-[90vh] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] as const }}
            className={`absolute inset-0 bg-gradient-to-br ${heroSlides[currentSlide].gradient}`}
          >
            {/* Decorative Elements */}
            <div className="absolute inset-0">
              <div className="absolute top-20 left-10 w-72 h-72 bg-rose-400/10 rounded-full blur-3xl" />
              <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300/10 rounded-full blur-3xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-fuchsia-400/5 rounded-full blur-3xl" />
            </div>

            {/* Decorative Lines */}
            <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-white/10 to-transparent" />
            <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-white/10 to-transparent" />

            {/* Content */}
            <div className="relative z-10 h-full flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-3xl">
                  {/* Small Label */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="flex items-center gap-3 mb-6"
                  >
                    <div className="w-12 h-px bg-amber-400" />
                    <span className="text-xs font-semibold tracking-[0.3em] uppercase text-amber-300">
                      New Season
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </motion.div>

                  {/* Title */}
                  <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] as const }}
                    className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white leading-[0.95] tracking-tight"
                  >
                    {heroSlides[currentSlide].title}
                  </motion.h1>

                  {/* Subtitle */}
                  <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="mt-6 md:mt-8 text-lg md:text-xl text-white/70 max-w-xl leading-relaxed"
                  >
                    {heroSlides[currentSlide].subtitle}
                  </motion.p>

                  {/* CTAs */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.7 }}
                    className="mt-8 md:mt-10 flex flex-wrap gap-4"
                  >
                    <Button
                      className="bg-rose-600 hover:bg-rose-700 text-white rounded-full px-8 py-6 text-base font-medium shadow-lg shadow-rose-600/25 transition-all duration-300 hover:shadow-xl hover:shadow-rose-600/30"
                      onClick={() => navigate('shop')}
                    >
                      <ShoppingBag className="w-4 h-4 mr-2" />
                      {heroSlides[currentSlide].cta1}
                    </Button>
                    <Button
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 py-6 text-base font-medium backdrop-blur-sm transition-all duration-300"
                      onClick={() => navigate('shop')}
                    >
                      {heroSlides[currentSlide].cta2}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`transition-all duration-500 rounded-full ${
                idx === currentSlide
                  ? 'w-8 h-2 bg-white'
                  : 'w-2 h-2 bg-white/40 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white dark:from-gray-950 to-transparent z-10" />
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 2: STYLE CATEGORIES
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="Explore"
            title="Shop by Style"
            subtitle="Discover your signature look across our curated fashion categories"
          />

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[3/4] rounded-2xl" />
                  <Skeleton className="h-4 w-2/3 mx-auto" />
                </div>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6"
            >
              {categories.slice(0, 6).map((category, idx) => (
                <motion.div
                  key={category.id}
                  variants={staggerItem}
                  className="group cursor-pointer"
                  onClick={() => viewCategory(category.slug)}
                >
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-rose-50 dark:bg-rose-950/30 border border-rose-100/50 dark:border-rose-900/30">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                        sizes="(max-width: 768px) 50vw, 16vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-4xl opacity-30">
                          {['👗', '👠', '👜', '💎', '🧣', '👒'][idx % 6]}
                        </div>
                      </div>
                    )}
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-rose-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                      <span className="text-white text-sm font-medium flex items-center gap-1">
                        Explore <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-3 text-center text-sm font-medium text-gray-800 dark:text-gray-200 tracking-wide">
                    {category.name}
                  </h3>
                  {category._count && (
                    <p className="text-center text-xs text-gray-400 mt-0.5">
                      {category._count.products} items
                    </p>
                  )}
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
              {['Sarees', 'Kurtis', 'Lehengas', 'Western', 'Accessories', 'Jewelry'].map((name, idx) => (
                <div
                  key={name}
                  className="group cursor-pointer"
                  onClick={() => navigate('shop')}
                >
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30 border border-rose-100/50 dark:border-rose-900/30 flex items-center justify-center">
                    <div className="text-4xl opacity-30">
                      {['👗', '👠', '👜', '💎', '🧣', '👒'][idx]}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-rose-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                  <h3 className="mt-3 text-center text-sm font-medium text-gray-800 dark:text-gray-200 tracking-wide">
                    {name}
                  </h3>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 3: TRENDING NOW
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-rose-50/50 dark:bg-rose-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="Hot Right Now"
            title="Trending Now"
            subtitle="The pieces everyone is coveting this season"
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {/* Large Feature Card */}
              {featuredProducts.slice(0, 1).map((product) => (
                <motion.div
                  key={product.id}
                  variants={staggerItem}
                  className="md:row-span-2 group cursor-pointer"
                  onClick={() => viewProduct(product.slug)}
                >
                  <div className="relative h-full min-h-[400px] md:min-h-0 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-rose-100/50 dark:border-rose-900/30">
                    <Image
                      src={getProductImage(product.mainImage, product.images, 0)}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                      {product.category && (
                        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-rose-300 mb-2 block">
                          {product.category.name}
                        </span>
                      )}
                      <h3 className="font-serif text-2xl md:text-3xl text-white leading-tight">
                        {product.name}
                      </h3>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-xl font-semibold text-white">
                          {formatPriceShort(product.discountPrice || product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-sm text-white/50 line-through">
                            {formatPriceShort(product.comparePrice)}
                          </span>
                        )}
                      </div>
                      <Button
                        className="mt-4 bg-rose-600 hover:bg-rose-700 text-white rounded-full px-6 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500"
                        onClick={(e) => { e.stopPropagation(); viewProduct(product.slug); }}
                      >
                        <ShoppingBag className="w-4 h-4 mr-2" />
                        Shop Now
                      </Button>
                    </div>
                    {/* Discount Badge */}
                    {product.comparePrice && (
                      <Badge className="absolute top-4 left-4 bg-rose-600 text-white rounded-full px-3 text-xs">
                        -{getDiscountPercent(product.price, product.comparePrice)}%
                      </Badge>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Smaller Editorial Cards */}
              {featuredProducts.slice(1, 6).map((product, idx) => (
                <motion.div
                  key={product.id}
                  variants={staggerItem}
                  className="group cursor-pointer"
                  onClick={() => viewProduct(product.slug)}
                >
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-rose-100/50 dark:border-rose-900/30">
                    <Image
                      src={getProductImage(product.mainImage, product.images, idx + 1)}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 50vw, 16vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                      <h3 className="font-serif text-lg text-white leading-tight">{product.name}</h3>
                      <span className="text-sm font-medium text-rose-200 mt-1 block">
                        {formatPriceShort(product.discountPrice || product.price)}
                      </span>
                    </div>
                    {/* Wishlist */}
                    <button className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white dark:hover:bg-gray-800">
                      <Heart className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                    {product.comparePrice && (
                      <Badge className="absolute top-3 left-3 bg-rose-600 text-white rounded-full px-2.5 text-[10px]">
                        -{getDiscountPercent(product.price, product.comparePrice)}%
                      </Badge>
                    )}
                  </div>
                  <div className="mt-3">
                    {product.category && (
                      <p className="text-[10px] tracking-[0.15em] uppercase text-rose-600 dark:text-rose-400">
                        {product.category.name}
                      </p>
                    )}
                    <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-0.5 line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatPriceShort(product.discountPrice || product.price)}
                      </span>
                      {product.comparePrice && (
                        <span className="text-xs text-gray-400 line-through">
                          {formatPriceShort(product.comparePrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="group cursor-pointer" onClick={() => navigate('shop')}>
                  <div className={`relative aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br ${['from-rose-100 to-pink-100 dark:from-rose-900/20 dark:to-pink-900/20', 'from-pink-100 to-fuchsia-100 dark:from-pink-900/20 dark:to-fuchsia-900/20', 'from-fuchsia-100 to-rose-100 dark:from-fuchsia-900/20 dark:to-rose-900/20'][i % 3]} flex items-center justify-center`}>
                    <Sparkles className="w-8 h-8 text-rose-300 dark:text-rose-600" />
                  </div>
                  <div className="mt-3">
                    <p className="text-[10px] tracking-[0.15em] uppercase text-rose-600 dark:text-rose-400">Collection</p>
                    <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-0.5">Featured Style {i + 1}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 4: LOOKBOOK BANNER
          ═══════════════════════════════════════════ */}
      <section className="relative py-28 md:py-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-rose-900 via-pink-900 to-fuchsia-900" />
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 50px, rgba(255,255,255,0.03) 50px, rgba(255,255,255,0.03) 100px)',
          }} />
          <div className="absolute top-10 right-10 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-rose-400/10 rounded-full blur-3xl" />
        </div>

        {/* Decorative Corners */}
        <div className="absolute top-8 left-8 w-20 h-20 border-t border-l border-amber-400/30" />
        <div className="absolute bottom-8 right-8 w-20 h-20 border-b border-r border-amber-400/30" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={fadeInUp}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <Crown className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-semibold tracking-[0.3em] uppercase text-amber-300">Exclusive</span>
              <Crown className="w-5 h-5 text-amber-400" />
            </div>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-white leading-tight">
              The Lookbook
            </h2>
            <p className="mt-6 text-lg text-white/60 max-w-xl mx-auto leading-relaxed">
              Explore our styled collections and find your next signature look. From runway inspiration to everyday elegance.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button
                className="bg-white text-rose-900 hover:bg-rose-50 rounded-full px-8 py-6 text-base font-medium shadow-lg transition-all duration-300"
                onClick={() => navigate('shop')}
              >
                <Palette className="w-4 h-4 mr-2" />
                View Lookbook
              </Button>
              <Button
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 rounded-full px-8 py-6 text-base font-medium backdrop-blur-sm transition-all duration-300"
                onClick={() => navigate('shop')}
              >
                Shop the Edit
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 5: NEW COLLECTION
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <SectionHeading
              label="Just Landed"
              title="New Collection"
              subtitle="Fresh arrivals to elevate your wardrobe"
            />
            <div className="hidden md:flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="rounded-full border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                onClick={() => {
                  const container = document.getElementById('new-arrival-scroll');
                  if (container) container.scrollBy({ left: -320, behavior: 'smooth' });
                }}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                onClick={() => {
                  const container = document.getElementById('new-arrival-scroll');
                  if (container) container.scrollBy({ left: 320, behavior: 'smooth' });
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex gap-5 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[260px] md:min-w-[280px]">
                  <Skeleton className="aspect-[3/4] rounded-2xl" />
                  <Skeleton className="h-4 w-3/4 mt-3" />
                  <Skeleton className="h-4 w-1/2 mt-2" />
                </div>
              ))}
            </div>
          ) : newArrivals.length > 0 ? (
            <div
              id="new-arrival-scroll"
              className="flex gap-5 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {newArrivals.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08, duration: 0.6 }}
                  className="min-w-[260px] md:min-w-[280px] snap-start"
                >
                  <div
                    className="group cursor-pointer"
                    onClick={() => viewProduct(product.slug)}
                  >
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-rose-100/50 dark:border-rose-900/30">
                      <Image
                        src={getProductImage(product.mainImage, product.images, idx)}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="280px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      {/* Quick Add */}
                      <div className="absolute bottom-4 left-4 right-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                        <Button
                          className="w-full bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-lg"
                          onClick={(e) => { e.stopPropagation(); viewProduct(product.slug); }}
                        >
                          <ShoppingBag className="w-4 h-4 mr-2" />
                          Quick View
                        </Button>
                      </div>
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        {product.isNewArrival && (
                          <Badge className="bg-rose-600 text-white rounded-full px-2.5 text-[10px]">
                            New
                          </Badge>
                        )}
                        {product.comparePrice && (
                          <Badge className="bg-amber-500 text-white rounded-full px-2.5 text-[10px]">
                            -{getDiscountPercent(product.price, product.comparePrice)}%
                          </Badge>
                        )}
                      </div>
                      <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <Heart className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300" />
                      </button>
                    </div>
                    <div className="mt-3">
                      {product.category && (
                        <p className="text-[10px] tracking-[0.15em] uppercase text-rose-600 dark:text-rose-400">
                          {product.category.name}
                        </p>
                      )}
                      <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-0.5 line-clamp-1">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatPriceShort(product.discountPrice || product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatPriceShort(product.comparePrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div
              id="new-arrival-scroll"
              className="flex gap-5 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="min-w-[260px] md:min-w-[280px] snap-start">
                  <div className="group cursor-pointer" onClick={() => navigate('shop')}>
                    <div className={`aspect-[3/4] rounded-2xl bg-gradient-to-br ${['from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20', 'from-pink-50 to-fuchsia-50 dark:from-pink-900/20 dark:to-fuchsia-900/20', 'from-fuchsia-50 to-rose-50 dark:from-fuchsia-900/20 dark:to-rose-900/20'][i % 3]} flex items-center justify-center`}>
                      <Gem className="w-8 h-8 text-rose-200 dark:text-rose-700" />
                    </div>
                    <div className="mt-3">
                      <p className="text-[10px] tracking-[0.15em] uppercase text-rose-600 dark:text-rose-400">New Arrival</p>
                      <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-0.5">Style {i + 1}</h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 6: BEST SELLERS
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-rose-50/50 dark:bg-rose-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="Most Loved"
            title="Best Sellers"
            subtitle="Our community's top picks that keep coming back for more"
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
              ))}
            </div>
          ) : bestSellers.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {bestSellers.map((product, idx) => (
                <motion.div key={product.id} variants={staggerItem}>
                  <div
                    className="group cursor-pointer"
                    onClick={() => viewProduct(product.slug)}
                  >
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-rose-100/50 dark:border-rose-900/30 shadow-sm hover:shadow-xl transition-shadow duration-500">
                      <Image
                        src={getProductImage(product.mainImage, product.images, idx)}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      {/* Best Seller Badge */}
                      <Badge className="absolute top-3 left-3 bg-amber-500 text-white rounded-full px-3 text-[10px] font-semibold flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        Best Seller
                      </Badge>

                      {/* Quick Actions */}
                      <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <button className="w-9 h-9 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 shadow-sm transition-colors">
                          <Heart className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        </button>
                        <button className="w-9 h-9 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 shadow-sm transition-colors">
                          <ShoppingBag className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        </button>
                      </div>

                      {/* Quick View Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                        <Button
                          className="w-full rounded-none bg-rose-600 hover:bg-rose-700 text-white h-11 font-medium"
                          onClick={(e) => { e.stopPropagation(); viewProduct(product.slug); }}
                        >
                          View Details
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4">
                      {product.category && (
                        <p className="text-[10px] tracking-[0.15em] uppercase text-rose-600 dark:text-rose-400">
                          {product.category.name}
                        </p>
                      )}
                      <h3 className="font-serif text-lg text-gray-900 dark:text-white mt-1 line-clamp-1">
                        {product.name}
                      </h3>
                      {/* Rating */}
                      {(product.avgRating || (product.reviews && product.reviews.length > 0)) && (
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, si) => (
                              <Star
                                key={si}
                                className={`w-3.5 h-3.5 ${
                                  si < Math.floor(product.avgRating || (product.reviews?.reduce((s, r) => s + r.rating, 0) ?? 0) / (product.reviews?.length || 1))
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-gray-200 dark:text-gray-700'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-400">
                            ({product.reviewCount || product.reviews?.length || 0})
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-lg font-semibold text-gray-900 dark:text-white">
                          {formatPriceShort(product.discountPrice || product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatPriceShort(product.comparePrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="group cursor-pointer" onClick={() => navigate('shop')}>
                  <div className={`aspect-[3/4] rounded-2xl bg-gradient-to-br ${['from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20', 'from-pink-50 to-fuchsia-50 dark:from-pink-900/20 dark:to-fuchsia-900/20', 'from-fuchsia-50 to-rose-50 dark:from-fuchsia-900/20 dark:to-rose-900/20', 'from-rose-50 to-fuchsia-50 dark:from-rose-900/20 dark:to-fuchsia-900/20'][i]} flex items-center justify-center`}>
                    <Crown className="w-10 h-10 text-rose-200 dark:text-rose-700" />
                  </div>
                  <div className="mt-4">
                    <p className="text-[10px] tracking-[0.15em] uppercase text-rose-600 dark:text-rose-400">Popular</p>
                    <h3 className="font-serif text-lg text-gray-900 dark:text-white mt-1">Best Seller {i + 1}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* View All CTA */}
          <div className="text-center mt-12">
            <Button
              variant="outline"
              className="rounded-full border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 px-8 py-5 transition-all duration-300"
              onClick={() => navigate('shop')}
            >
              View All Best Sellers
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 7: FLASH DEALS
          ═══════════════════════════════════════════ */}
      {flashDeals.length > 0 && (
        <section className="py-20 md:py-28 bg-gradient-to-br from-rose-900 via-pink-900 to-fuchsia-900 relative overflow-hidden">
          {/* Decorative Background */}
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-400/10 rounded-full blur-3xl" />
          </div>
          <div className="absolute top-6 left-6 w-16 h-16 border-t border-l border-amber-400/20 rounded-tl-lg" />
          <div className="absolute bottom-6 right-6 w-16 h-16 border-b border-r border-amber-400/20 rounded-br-lg" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label="Limited Time"
              title="Flash Deals"
              subtitle="Exclusive offers on premium fashion — don't miss out"
              light
            />

            {/* Countdown Timer */}
            {flashDeals[0]?.endDate && (
              <FlashDealCountdown endDate={flashDeals[0].endDate} />
            )}

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10"
            >
              {flashDeals.slice(0, 4).map((deal: any, idx: number) => {
                const product = deal.product;
                if (!product) return null;
                const discountedPrice = deal.discountedPrice || (product.price * (1 - (deal.discountPercent || 0) / 100));

                return (
                  <motion.div key={deal.id} variants={staggerItem}>
                    <div
                      className="group cursor-pointer"
                      onClick={() => product.slug && viewProduct(product.slug)}
                    >
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-white/5 border border-white/10 backdrop-blur-sm">
                        <Image
                          src={getProductImage(product.mainImage, product.images, idx)}
                          alt={product.name}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                        {/* Discount Badge */}
                        <Badge className="absolute top-3 left-3 bg-rose-600 text-white rounded-full px-3 text-xs font-bold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          -{deal.discountPercent}%
                        </Badge>

                        {/* Sold Progress */}
                        {deal.maxQuantity && (
                          <div className="absolute bottom-3 left-3 right-3">
                            <div className="flex items-center justify-between text-[10px] text-white/80 mb-1">
                              <span>{deal.soldQuantity || 0} sold</span>
                              <span>{deal.maxQuantity - (deal.soldQuantity || 0)} left</span>
                            </div>
                            <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-rose-500 to-amber-400 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(100, ((deal.soldQuantity || 0) / deal.maxQuantity) * 100)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3">
                        <h3 className="font-serif text-lg text-white line-clamp-1">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-lg font-bold text-amber-400">
                            {formatPriceShort(discountedPrice)}
                          </span>
                          <span className="text-sm text-white/40 line-through">
                            {formatPriceShort(product.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════
          SECTION 8: DESIGNER SPOTLIGHT
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="Meet the Makers"
            title="Designer Spotlight"
            subtitle="Celebrating the visionaries behind your favourite pieces"
          />

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="text-center">
                  <Skeleton className="w-24 h-24 rounded-full mx-auto" />
                  <Skeleton className="h-4 w-24 mx-auto mt-4" />
                  <Skeleton className="h-3 w-16 mx-auto mt-2" />
                </div>
              ))}
            </div>
          ) : brands.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {brands.slice(0, 8).map((brand, idx) => (
                <motion.div
                  key={brand.id}
                  variants={staggerItem}
                  className="group cursor-pointer text-center"
                  onClick={() => navigate('shop')}
                >
                  <div className="relative w-28 h-28 md:w-32 md:h-32 mx-auto rounded-full overflow-hidden bg-rose-50 dark:bg-rose-950/30 border-2 border-rose-100 dark:border-rose-900/50 group-hover:border-amber-400 transition-colors duration-500">
                    {brand.logo ? (
                      <Image
                        src={brand.logo}
                        alt={brand.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                        sizes="128px"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/40 dark:to-pink-900/40">
                        <span className="font-serif text-2xl text-rose-400 dark:text-rose-500">
                          {brand.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-rose-600/0 group-hover:bg-rose-600/20 transition-colors duration-500 flex items-center justify-center">
                      <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs font-medium tracking-wider uppercase">
                        Explore
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-4 font-serif text-lg text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors duration-300">
                    {brand.name}
                  </h3>
                  {brand._count && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {brand._count.products} Collections
                    </p>
                  )}
                  {/* Gold Underline */}
                  <div className="w-8 h-0.5 bg-amber-400 mx-auto mt-2 scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {['Aarong', 'Kay Kraft', 'Rang', 'Deshal', 'Anjan\'s', 'Nogor', 'Bibiana', 'Tant'].slice(0, 8).map((name, idx) => (
                <div
                  key={name}
                  className="group cursor-pointer text-center"
                  onClick={() => navigate('shop')}
                >
                  <div className="relative w-28 h-28 md:w-32 md:h-32 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/30 dark:to-pink-900/30 border-2 border-rose-100 dark:border-rose-900/50 group-hover:border-amber-400 transition-colors duration-500 flex items-center justify-center">
                    <span className="font-serif text-3xl text-rose-300 dark:text-rose-600">
                      {name.charAt(0)}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-lg text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors duration-300">
                    {name}
                  </h3>
                  <div className="w-8 h-0.5 bg-amber-400 mx-auto mt-2 scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 9: CUSTOMER LOVE
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-rose-50/50 dark:bg-rose-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="Testimonials"
            title="Customer Love"
            subtitle="What our community says about their fashion experience"
          />

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8"
          >
            {displayTestimonials.slice(0, 3).map((testimonial: any, idx: number) => (
              <motion.div key={testimonial.id || idx} variants={staggerItem}>
                <Card className="p-6 md:p-8 bg-white dark:bg-gray-900/80 border-rose-100 dark:border-rose-900/30 shadow-sm hover:shadow-lg transition-shadow duration-500 relative overflow-hidden">
                  {/* Decorative Quote Mark */}
                  <div className="absolute top-4 right-4 font-serif text-6xl text-rose-100 dark:text-rose-900/50 leading-none select-none">
                    &ldquo;
                  </div>

                  {/* Gold Top Border */}
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 via-rose-400 to-amber-400" />

                  {/* Stars */}
                  <div className="flex items-center gap-0.5 mb-4">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star
                        key={si}
                        className={`w-4 h-4 ${
                          si < (testimonial.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 dark:text-gray-700'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comment */}
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm md:text-base relative z-10">
                    {testimonial.comment}
                  </p>

                  {/* Author */}
                  <div className="mt-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-200 to-pink-200 dark:from-rose-800 dark:to-pink-800 flex items-center justify-center">
                      <span className="text-sm font-semibold text-rose-700 dark:text-rose-200">
                        {(testimonial.name || 'A').charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {testimonial.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {testimonial.role || 'Verified Customer'}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 10: NEWSLETTER
          ═══════════════════════════════════════════ */}
      <section className="py-20 md:py-28 bg-white dark:bg-gray-950 relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-rose-200 dark:via-rose-800 to-transparent" />
        <div className="absolute top-10 left-10 w-32 h-32 bg-rose-100/50 dark:bg-rose-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-pink-100/50 dark:bg-pink-900/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={fadeInUp}
            transition={{ duration: 0.8 }}
          >
            {/* Icon */}
            <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto mb-6">
              <Mail className="w-7 h-7 text-rose-600 dark:text-rose-400" />
            </div>

            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-gray-900 dark:text-white tracking-tight">
              Stay in Style
            </h2>
            <p className="mt-4 text-gray-500 dark:text-gray-400 text-base md:text-lg leading-relaxed">
              Be the first to know about new collections, exclusive offers, and style inspiration. Join our fashion community.
            </p>

            {/* Subscribe Form */}
            <form onSubmit={handleNewsletterSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-full border-rose-200 dark:border-rose-800 focus:border-rose-500 focus:ring-rose-500/20 bg-white dark:bg-gray-900 px-5 h-12"
                required
              />
              <Button
                type="submit"
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-full px-8 h-12 font-medium shadow-lg shadow-rose-600/20 transition-all duration-300 hover:shadow-xl hover:shadow-rose-600/30"
              >
                {subscribed ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Subscribed!
                  </>
                ) : (
                  <>
                    Subscribe
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-4 text-xs text-gray-400">
              No spam, ever. Unsubscribe anytime.
            </p>

            {/* Trust Indicators */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-6 md:gap-10">
              <div className="flex items-center gap-2 text-gray-400">
                <Gem className="w-4 h-4 text-amber-500" />
                <span className="text-xs tracking-wider uppercase">Premium Quality</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Heart className="w-4 h-4 text-rose-500" />
                <span className="text-xs tracking-wider uppercase">10K+ Happy Customers</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <ShoppingBag className="w-4 h-4 text-rose-500" />
                <span className="text-xs tracking-wider uppercase">Free Returns</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

// ─── Flash Deal Countdown Component ───
function FlashDealCountdown({ endDate }: { endDate: string }) {
  const timeLeft = useCountdown(endDate);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="flex items-center justify-center gap-3 md:gap-4"
    >
      <CountdownBox value={timeLeft.hours} label="Hours" />
      <span className="text-2xl font-serif text-white/40 mt-[-20px]">:</span>
      <CountdownBox value={timeLeft.minutes} label="Mins" />
      <span className="text-2xl font-serif text-white/40 mt-[-20px]">:</span>
      <CountdownBox value={timeLeft.seconds} label="Secs" />
    </motion.div>
  );
}
