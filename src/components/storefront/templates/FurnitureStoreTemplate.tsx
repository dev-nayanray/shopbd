'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Heart,
  Truck,
  Shield,
  RotateCcw,
  TreePine,
  Home,
  Lamp,
  Sofa,
  Mail,
  Ruler,
  Paintbrush,
  Clock,
  Flame,
  Sparkles,
  Quote,
} from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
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
  getDiscountPercent,
} from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Product, Category, Brand } from '@/types';

// ─── Hero Slides ──────────────────────────────────────────────────────
const heroSlides = [
  {
    title: 'Transform Your Space',
    subtitle:
      'Discover handcrafted furniture and home decor that turns houses into homes. Quality that lasts generations.',
    cta1: 'Shop Collection',
    cta2: 'Get Inspired',
    gradient: 'from-amber-900 via-stone-800 to-amber-950',
  },
  {
    title: 'Scandinavian Simplicity',
    subtitle:
      'Clean lines, natural materials, and timeless design. Create your minimalist sanctuary.',
    cta1: 'Explore Style',
    cta2: 'View Catalog',
    gradient: 'from-stone-800 via-amber-900 to-stone-900',
  },
  {
    title: 'Monsoon Comfort Sale',
    subtitle:
      'Cozy up with up to 40% off on sofas, beds, and comfort essentials. Free delivery on all orders.',
    cta1: 'Shop Sale',
    cta2: 'New Arrivals',
    gradient: 'from-amber-800 via-orange-900 to-stone-900',
  },
];

// ─── Room icons mapping ───────────────────────────────────────────────
const roomIcons: Record<string, typeof Sofa> = {
  'living room': Sofa,
  bedroom: Lamp,
  kitchen: Home,
  dining: Home,
  office: Ruler,
  bathroom: Paintbrush,
  garden: TreePine,
  default: Home,
};

function getRoomIcon(name: string) {
  const key = name.toLowerCase();
  for (const [k, v] of Object.entries(roomIcons)) {
    if (key.includes(k)) return v;
  }
  return roomIcons.default;
}

// ─── Testimonial type ─────────────────────────────────────────────────
interface TestimonialItem {
  id: string;
  name: string;
  avatar: string;
  role: string;
  company: string;
  rating: number;
  comment: string;
}

// ─── Flash deal type ──────────────────────────────────────────────────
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

// ─── Animation helpers ────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const sectionReveal = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
};

// ═══════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════
export default function FurnitureStoreTemplate() {
  // ─── Data state ─────────────────────────────────────────────────────
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [flashDeals, setFlashDeals] = useState<FlashDealItem[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  // ─── Loading state ──────────────────────────────────────────────────
  const [loading, setLoading] = useState(true);

  // ─── Hero slider ────────────────────────────────────────────────────
  const [heroIndex, setHeroIndex] = useState(0);
  const heroInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── New arrivals scroll ────────────────────────────────────────────
  const newArrivalsRef = useRef<HTMLDivElement>(null);

  // ─── Store actions ──────────────────────────────────────────────────
  const viewCategory = useUIStore((s) => s.viewCategory);
  const navigate = useUIStore((s) => s.navigate);

  // ─── Fetch all data ─────────────────────────────────────────────────
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [
          catRes,
          featRes,
          bestRes,
          newRes,
          flashRes,
          brandRes,
          cmsRes,
        ] = await Promise.allSettled([
          fetch('/api/categories'),
          fetch('/api/products?featured=true&limit=6'),
          fetch('/api/products?bestSeller=true&limit=4'),
          fetch('/api/products?newArrival=true&limit=8'),
          fetch('/api/flash-deals'),
          fetch('/api/brands'),
          fetch('/api/cms/homepages'),
        ]);

        if (catRes.status === 'fulfilled' && catRes.value.ok) {
          const data = await catRes.value.json();
          setCategories(data.categories || []);
        }
        if (featRes.status === 'fulfilled' && featRes.value.ok) {
          const data = await featRes.value.json();
          setFeaturedProducts(data.products || []);
        }
        if (bestRes.status === 'fulfilled' && bestRes.value.ok) {
          const data = await bestRes.value.json();
          setBestSellers(data.products || []);
        }
        if (newRes.status === 'fulfilled' && newRes.value.ok) {
          const data = await newRes.value.json();
          setNewArrivals(data.products || []);
        }
        if (flashRes.status === 'fulfilled' && flashRes.value.ok) {
          const data = await flashRes.value.json();
          setFlashDeals(data.flashDeals || []);
        }
        if (brandRes.status === 'fulfilled' && brandRes.value.ok) {
          const data = await brandRes.value.json();
          setBrands(data.brands || []);
        }
        if (cmsRes.status === 'fulfilled' && cmsRes.value.ok) {
          const data = await cmsRes.value.json();
          setTestimonials(data.testimonials || []);
        }
      } catch (err) {
        console.error('Error fetching furniture store data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // ─── Hero auto-play ─────────────────────────────────────────────────
  useEffect(() => {
    if (heroInterval.current) clearInterval(heroInterval.current);
    heroInterval.current = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => {
      if (heroInterval.current) clearInterval(heroInterval.current);
    };
  }, []);

  const heroPrev = useCallback(() => {
    setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    if (heroInterval.current) clearInterval(heroInterval.current);
  }, []);

  const heroNext = useCallback(() => {
    setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    if (heroInterval.current) clearInterval(heroInterval.current);
  }, []);

  // ─── New arrivals scroll ────────────────────────────────────────────
  const scrollNewArrivals = (dir: 'left' | 'right') => {
    if (!newArrivalsRef.current) return;
    const scrollAmount = 320;
    newArrivalsRef.current.scrollBy({
      left: dir === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // ─── Flash deal countdown ───────────────────────────────────────────
  const [countdowns, setCountdowns] = useState<Record<string, string>>({});

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const next: Record<string, string> = {};
      flashDeals.forEach((deal) => {
        const diff = new Date(deal.endDate).getTime() - now;
        if (diff <= 0) {
          next[deal.id] = 'Ended';
          return;
        }
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        next[deal.id] = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      });
      setCountdowns(next);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [flashDeals]);

  // ─── Skeleton loader ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50">
        <Skeleton className="h-[70vh] w-full rounded-none" />
        <div className="max-w-7xl mx-auto px-4 py-16 space-y-8">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-52 w-full rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-8 w-56 mt-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ═════════════════════════════════════════════════════════════════════
  // RENDER
  // ═════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-stone-50">
      {/* ─── 1. HERO SECTION ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' as const }}
            className={`relative bg-gradient-to-br ${heroSlides[heroIndex].gradient} min-h-[70vh] md:min-h-[80vh] flex items-center`}
          >
            {/* Decorative circles */}
            <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-amber-700/10 blur-3xl pointer-events-none" />
            <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-stone-600/10 blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-amber-800/5 blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 w-full">
              <div className="max-w-2xl">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.7, ease: 'easeOut' as const }}
                >
                  <Badge className="bg-amber-600/30 text-amber-100 border border-amber-500/30 rounded-full px-4 py-1 text-sm font-medium mb-6 backdrop-blur-sm">
                    <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                    Handcrafted With Love
                  </Badge>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.7, ease: 'easeOut' as const }}
                  className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight mb-6"
                >
                  {heroSlides[heroIndex].title}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.7, ease: 'easeOut' as const }}
                  className="text-lg md:text-xl text-amber-100/80 leading-relaxed mb-10 max-w-lg"
                >
                  {heroSlides[heroIndex].subtitle}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65, duration: 0.7, ease: 'easeOut' as const }}
                  className="flex flex-wrap gap-4"
                >
                  <Button
                    size="lg"
                    className="bg-amber-600 hover:bg-amber-500 text-white rounded-xl px-8 h-13 text-base font-semibold shadow-lg shadow-amber-900/30 transition-all duration-300"
                    onClick={() => navigate('shop')}
                  >
                    {heroSlides[heroIndex].cta1}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-amber-400/40 text-amber-100 hover:bg-amber-700/30 rounded-xl px-8 h-13 text-base font-medium backdrop-blur-sm transition-all duration-300"
                    onClick={() => navigate('shop')}
                  >
                    {heroSlides[heroIndex].cta2}
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Hero navigation arrows */}
            <div className="absolute bottom-8 right-8 md:bottom-12 md:right-12 flex gap-3">
              <button
                onClick={heroPrev}
                className="h-11 w-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300 flex items-center justify-center"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={heroNext}
                className="h-11 w-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300 flex items-center justify-center"
                aria-label="Next slide"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Slide indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 md:bottom-12 flex gap-2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroIndex(i)}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    i === heroIndex
                      ? 'w-8 bg-amber-400'
                      : 'w-2 bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ─── 2. ROOM INSPIRATION ─────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-14"
            >
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                <Home className="h-3.5 w-3.5 mr-1.5" />
                Room Inspiration
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Explore by Room
              </h2>
              <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
                Find the perfect pieces for every space in your home
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
              {categories.slice(0, 8).map((cat, i) => {
                const IconComp = getRoomIcon(cat.name);
                return (
                  <motion.div
                    key={cat.id}
                    custom={i}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-50px' }}
                  >
                    <button
                      onClick={() => viewCategory(cat.slug)}
                      className="group relative w-full aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer block"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-amber-900/70 via-stone-800/60 to-amber-950/70 z-10 group-hover:from-amber-900/50 group-hover:via-stone-800/40 group-hover:to-amber-950/50 transition-all duration-500" />
                      <Image
                        src={
                          cat.image && cat.image.startsWith('http')
                            ? cat.image
                            : `https://images.unsplash.com/photo-${
                                [
                                  '1586023492125-27b2c045efd7',
                                  '1631679706909-1844bbd07221',
                                  '1556909114-f6e7ad7d3136',
                                  '1556909172-54557c7e4fb7',
                                  '1505693415388-661d9e4e0b0c',
                                  '1540518614846-7eded433c457',
                                  '1615873952433-1b15da5b2826',
                                  '1618220178915-a87071e0a1c4',
                                ][i % 8]
                              }?w=400&h=500&fit=crop`
                        }
                        alt={cat.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white p-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 group-hover:bg-amber-500/60 group-hover:scale-110 transition-all duration-300">
                          <IconComp className="h-7 w-7" />
                        </div>
                        <h3 className="font-bold text-lg md:text-xl text-center leading-tight">
                          {cat.name}
                        </h3>
                        <p className="text-amber-200/80 text-sm mt-1">
                          {(cat as Category & { productCount?: number }).productCount || cat._count?.products || 0}{' '}
                          Products
                        </p>
                      </div>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── 3. FEATURED COLLECTION ──────────────────────────────────── */}
      {featuredProducts.length > 0 && (
        <section className="py-20 md:py-28 bg-amber-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-14"
            >
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                Curated Selection
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Featured Collection
              </h2>
              <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
                Our most loved pieces, handpicked for your home
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-50px' }}
                  className="group"
                >
                  <Card className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-500 bg-white dark:bg-gray-900/80 backdrop-blur cursor-pointer rounded-2xl">
                    <div
                      className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-800"
                      onClick={() =>
                        useUIStore.getState().viewProduct(product.slug)
                      }
                    >
                      <Image
                        src={getProductImage(
                          product.mainImage,
                          product.images,
                          i
                        )}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                      {product.isNewArrival && (
                        <Badge className="absolute top-4 left-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold">
                          New
                        </Badge>
                      )}
                      {product.comparePrice &&
                        product.comparePrice > product.price && (
                          <Badge className="absolute top-4 right-4 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold">
                            -
                            {getDiscountPercent(
                              product.price,
                              product.comparePrice
                            )}
                            %
                          </Badge>
                        )}
                    </div>
                    <div
                      className="p-5 space-y-2"
                      onClick={() =>
                        useUIStore.getState().viewProduct(product.slug)
                      }
                    >
                      {product.category && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-medium uppercase tracking-wider">
                          {product.category.name}
                        </p>
                      )}
                      <h3 className="font-semibold text-stone-900 dark:text-stone-100 text-lg leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="font-bold text-xl text-amber-700 dark:text-amber-500">
                          {formatPriceShort(product.price)}
                        </span>
                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <span className="text-sm text-stone-400 line-through">
                              {formatPriceShort(product.comparePrice)}
                            </span>
                          )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-12">
              <Button
                size="lg"
                className="bg-amber-700 hover:bg-amber-800 text-white rounded-xl px-10 h-12 font-semibold shadow-md shadow-amber-900/10 transition-all duration-300"
                onClick={() => navigate('shop')}
              >
                View All Collection
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ─── 4. COMFORT HIGHLIGHTS ───────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="text-center mb-14"
          >
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
              <Shield className="h-3.5 w-3.5 mr-1.5" />
              Why Choose Us
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
              Comfort You Can Trust
            </h2>
            <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
              We go the extra mile so you can relax at home
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Truck,
                title: 'Free Assembly',
                desc: 'Professional assembly included with every furniture order. Sit back while we set up your space.',
                color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
                ring: 'group-hover:ring-amber-300/50',
              },
              {
                icon: TreePine,
                title: 'Quality Materials',
                desc: 'Sustainably sourced solid wood and premium fabrics. Built to last for generations.',
                color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
                ring: 'group-hover:ring-emerald-300/50',
              },
              {
                icon: RotateCcw,
                title: '30-Day Returns',
                desc: 'Not the right fit? Return within 30 days for a full refund, no questions asked.',
                color: 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300',
                ring: 'group-hover:ring-stone-300/50',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
              >
                <Card className="group p-8 text-center border-0 shadow-sm hover:shadow-lg transition-all duration-500 bg-stone-50/60 dark:bg-gray-900/60 rounded-2xl h-full">
                  <div
                    className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${item.color} mb-6 ring-4 ring-transparent ${item.ring} transition-all duration-300`}
                  >
                    <item.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-stone-500 dark:text-stone-400 leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. BEST SELLERS ─────────────────────────────────────────── */}
      {bestSellers.length > 0 && (
        <section className="py-20 md:py-28 bg-amber-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-14"
            >
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                <Flame className="h-3.5 w-3.5 mr-1.5" />
                Most Popular
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Best Sellers
              </h2>
              <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
                Our community&apos;s top-rated and most-loved pieces
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {bestSellers.map((product, i) => (
                <motion.div
                  key={product.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-50px' }}
                >
                  <ProductCard product={product as Product & { avgRating?: number; reviewCount?: number; discountPrice?: number }} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 6. MATERIAL SHOWCASE ────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Wood Collection */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, ease: 'easeOut' as const }}
              className="relative rounded-3xl overflow-hidden min-h-[320px] md:min-h-[400px] group cursor-pointer"
              onClick={() => navigate('shop')}
            >
              <Image
                src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=400&fit=crop"
                alt="Wood Collection"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-amber-950/80 via-amber-900/30 to-transparent z-10" />
              <div className="absolute bottom-0 left-0 right-0 z-20 p-8 md:p-10">
                <Badge className="bg-amber-600/40 text-amber-100 border border-amber-500/30 rounded-full px-3 py-1 text-xs font-medium mb-3 backdrop-blur-sm">
                  <TreePine className="h-3 w-3 mr-1" />
                  Natural
                </Badge>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  Wood Collection
                </h3>
                <p className="text-amber-100/70 mb-5 max-w-xs">
                  Solid oak, walnut & teak pieces that age gracefully
                </p>
                <Button className="bg-amber-700 hover:bg-amber-600 text-white rounded-xl px-6 shadow-lg shadow-amber-900/20 transition-all duration-300">
                  Explore Wood
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>

            {/* Fabric Collection */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, ease: 'easeOut' as const }}
              className="relative rounded-3xl overflow-hidden min-h-[320px] md:min-h-[400px] group cursor-pointer"
              onClick={() => navigate('shop')}
            >
              <Image
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=700&h=400&fit=crop"
                alt="Fabric Collection"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-800/30 to-transparent z-10" />
              <div className="absolute bottom-0 left-0 right-0 z-20 p-8 md:p-10">
                <Badge className="bg-stone-600/40 text-stone-100 border border-stone-400/30 rounded-full px-3 py-1 text-xs font-medium mb-3 backdrop-blur-sm">
                  <Paintbrush className="h-3 w-3 mr-1" />
                  Textile
                </Badge>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  Fabric Collection
                </h3>
                <p className="text-stone-100/70 mb-5 max-w-xs">
                  Premium upholstery in linen, velvet & bouclé
                </p>
                <Button className="bg-stone-700 hover:bg-stone-600 text-white rounded-xl px-6 shadow-lg shadow-stone-900/20 transition-all duration-300">
                  Explore Fabric
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 7. NEW ARRIVALS ─────────────────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section className="py-20 md:py-28 bg-amber-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="flex items-end justify-between mb-10"
            >
              <div>
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  Just Arrived
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100">
                  New Arrivals
                </h2>
              </div>
              <div className="hidden sm:flex gap-2">
                <button
                  onClick={() => scrollNewArrivals('left')}
                  className="h-10 w-10 rounded-full bg-white dark:bg-gray-800 shadow-md flex items-center justify-center hover:bg-amber-50 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="h-5 w-5 text-stone-600 dark:text-stone-300" />
                </button>
                <button
                  onClick={() => scrollNewArrivals('right')}
                  className="h-10 w-10 rounded-full bg-white dark:bg-gray-800 shadow-md flex items-center justify-center hover:bg-amber-50 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="h-5 w-5 text-stone-600 dark:text-stone-300" />
                </button>
              </div>
            </motion.div>

            <div
              ref={newArrivalsRef}
              className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-amber-300 scrollbar-track-transparent"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {newArrivals.map((product, i) => (
                <motion.div
                  key={product.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-50px' }}
                  className="min-w-[260px] sm:min-w-[280px] flex-shrink-0"
                  style={{ scrollSnapAlign: 'start' }}
                >
                  <ProductCard product={product as Product & { avgRating?: number; reviewCount?: number; discountPrice?: number }} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 8. FLASH DEALS ──────────────────────────────────────────── */}
      {flashDeals.length > 0 && (
        <section className="py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-14"
            >
              <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                Limited Time
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Flash Deals
              </h2>
              <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
                Grab these deals before time runs out
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {flashDeals.slice(0, 6).map((deal, i) => {
                const product = deal.product;
                return (
                  <motion.div
                    key={deal.id}
                    custom={i}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-50px' }}
                  >
                    <Card className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-500 bg-white dark:bg-gray-900/80 rounded-2xl group cursor-pointer">
                      <div
                        className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-800"
                        onClick={() =>
                          useUIStore.getState().viewProduct(product.slug)
                        }
                      >
                        <Image
                          src={getProductImage(
                            product.mainImage,
                            product.images,
                            i
                          )}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                        <div className="absolute top-4 left-4">
                          <Badge className="bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-bold px-3">
                            <Flame className="h-3.5 w-3.5 mr-1" />
                            -{deal.discountPercent}%
                          </Badge>
                        </div>
                        <div className="absolute top-4 right-4">
                          <div className="bg-stone-900/80 backdrop-blur-sm text-white rounded-xl px-3 py-2 text-center">
                            <p className="text-[10px] uppercase tracking-wider text-amber-300 font-medium">
                              Ends in
                            </p>
                            <p className="text-sm font-bold tabular-nums">
                              {countdowns[deal.id] || '--:--:--'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div
                        className="p-5 space-y-3"
                        onClick={() =>
                          useUIStore.getState().viewProduct(product.slug)
                        }
                      >
                        <h3 className="font-semibold text-stone-900 dark:text-stone-100 text-lg leading-snug line-clamp-1">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xl text-amber-700 dark:text-amber-500">
                            {formatPriceShort(
                              deal.product.discountPrice || product.price
                            )}
                          </span>
                          <span className="text-sm text-stone-400 line-through">
                            {formatPriceShort(product.price)}
                          </span>
                        </div>
                        {deal.maxQuantity && deal.maxQuantity > 0 && (
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs text-stone-500">
                              <span>
                                {deal.soldQuantity} sold
                              </span>
                              <span>
                                {deal.maxQuantity - deal.soldQuantity} left
                              </span>
                            </div>
                            <Progress
                              value={deal.soldPercentage}
                              className="h-2 bg-stone-200 dark:bg-stone-700 [&>[data-slot=indicator]]:bg-gradient-to-r [&>[data-slot=indicator]]:from-amber-500 [&>[data-slot=indicator]]:to-orange-500"
                            />
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── 9. TRUSTED BRANDS ───────────────────────────────────────── */}
      {brands.length > 0 && (
        <section className="py-20 md:py-28 bg-amber-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-14"
            >
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                <Shield className="h-3.5 w-3.5 mr-1.5" />
                Trusted Partners
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Brands We Trust
              </h2>
              <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
                Partnered with the finest names in home & living
              </p>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
              {brands.slice(0, 12).map((brand, i) => (
                <motion.div
                  key={brand.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-50px' }}
                >
                  <Card className="group flex flex-col items-center justify-center p-6 border-0 shadow-sm hover:shadow-md transition-all duration-300 bg-white dark:bg-gray-900/60 rounded-2xl h-full cursor-pointer">
                    <div className="w-16 h-16 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mb-3 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 transition-colors duration-300">
                      {brand.logo && brand.logo.startsWith('http') ? (
                        <Image
                          src={brand.logo}
                          alt={brand.name}
                          width={40}
                          height={40}
                          className="object-contain"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                          {brand.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <p className="font-medium text-stone-800 dark:text-stone-200 text-sm text-center">
                      {brand.name}
                    </p>
                    {(brand as Brand & { productCount?: number })
                      .productCount !== undefined && (
                      <p className="text-xs text-stone-400 mt-1">
                        {(brand as Brand & { productCount?: number })
                          .productCount}{' '}
                        items
                      </p>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 10. CUSTOMER STORIES ────────────────────────────────────── */}
      {testimonials.length > 0 && (
        <section className="py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionReveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              className="text-center mb-14"
            >
              <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full px-4 py-1 text-sm font-medium mb-4">
                <Heart className="h-3.5 w-3.5 mr-1.5" />
                Happy Homes
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                Customer Stories
              </h2>
              <p className="text-stone-500 dark:text-stone-400 max-w-xl mx-auto text-lg">
                Real experiences from our community
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.slice(0, 6).map((t, i) => (
                <motion.div
                  key={t.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-50px' }}
                >
                  <Card className="p-6 md:p-8 border-0 shadow-sm hover:shadow-md transition-all duration-500 bg-stone-50/60 dark:bg-gray-900/60 rounded-2xl h-full flex flex-col">
                    <div className="flex items-center gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <Star
                          key={si}
                          className={`h-4 w-4 ${
                            si < t.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-stone-200 text-stone-200 dark:fill-stone-700 dark:text-stone-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="relative flex-1 mb-6">
                      <Quote className="absolute -top-1 -left-1 h-6 w-6 text-amber-300/40 dark:text-amber-700/30" />
                      <p className="text-stone-600 dark:text-stone-300 leading-relaxed pl-5">
                        {t.comment}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-stone-200/60 dark:border-stone-700/40">
                      <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold text-sm">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-stone-100 text-sm">
                          {t.name}
                        </p>
                        <p className="text-xs text-stone-400">
                          {t.role} &middot; {t.company}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 11. NEWSLETTER ──────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-gradient-to-br from-amber-900 via-stone-800 to-amber-950 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-700/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-stone-600/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            variants={sectionReveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-600/20 backdrop-blur-sm mb-8">
              <Mail className="h-8 w-8 text-amber-300" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Make Your House a Home
            </h2>
            <p className="text-amber-100/70 text-lg mb-10 leading-relaxed">
              Get exclusive offers, interior design tips, and early access to
              new collections. Join our cozy community of home lovers.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
              <Input
                type="email"
                placeholder="Your email address"
                className="h-13 bg-white/10 backdrop-blur-sm border-amber-500/30 text-white placeholder:text-amber-200/50 rounded-xl focus-visible:ring-amber-400/50 focus-visible:border-amber-400/50 text-base"
              />
              <Button
                size="lg"
                className="bg-amber-600 hover:bg-amber-500 text-white rounded-xl px-8 h-13 font-semibold shadow-lg shadow-amber-900/30 whitespace-nowrap transition-all duration-300"
              >
                Subscribe
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            <p className="text-amber-200/40 text-xs mt-4">
              No spam, unsubscribe anytime. Join 12,000+ happy subscribers.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
