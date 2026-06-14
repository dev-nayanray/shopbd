'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Zap,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Wifi,
  Battery,
  Monitor,
  Star,
  Mail,
  Shield,
  Truck,
  Headphones,
  Clock,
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
import { formatPriceShort, getProductImage, getDiscountPercent } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Product, Category, Brand } from '@/types';

// ─── Hero Slides ───────────────────────────────────────────────
const heroSlides = [
  {
    title: 'Next-Gen Tech at Your Fingertips',
    subtitle:
      'Explore cutting-edge electronics with the latest innovations. From smartphones to smart homes.',
    cta1: 'Shop Tech',
    cta2: 'Top Deals',
    gradient: 'from-cyan-900 via-blue-900 to-violet-900',
  },
  {
    title: 'Gaming Week - Save Up to 35%',
    subtitle:
      'Premium gaming laptops, peripherals, and accessories. Level up your setup.',
    cta1: 'Gaming Store',
    cta2: 'See All Deals',
    gradient: 'from-violet-900 via-purple-900 to-indigo-900',
  },
  {
    title: 'Smart Home Revolution',
    subtitle:
      'Transform your home with smart devices. Automation, security & entertainment.',
    cta1: 'Smart Home',
    cta2: 'Explore All',
    gradient: 'from-blue-900 via-cyan-900 to-teal-900',
  },
];

// ─── Stats Data ────────────────────────────────────────────────
const statsData = [
  { label: 'Products', value: 500, suffix: '+', icon: Cpu },
  { label: 'Brands', value: 100, suffix: '+', icon: Monitor },
  { label: 'Happy Customers', value: 50, suffix: 'K+', icon: Headphones },
  { label: 'Support', value: 24, suffix: '/7', icon: Clock },
];

// ─── Category Icons Map ────────────────────────────────────────
const categoryIconMap: Record<string, React.ReactNode> = {
  electronics: <Cpu className="h-6 w-6" />,
  'home-living': <Monitor className="h-6 w-6" />,
  default: <Zap className="h-6 w-6" />,
};

// ─── Tech Specs for Hero ───────────────────────────────────────
const techSpecs = [
  { icon: Cpu, label: 'Processor', value: 'Snapdragon 8 Gen 3' },
  { icon: Wifi, label: 'Connectivity', value: 'Wi-Fi 7 / 5G' },
  { icon: Battery, label: 'Battery', value: '5500 mAh' },
  { icon: Monitor, label: 'Display', value: '120Hz AMOLED' },
];

// ─── Animated Counter Hook ─────────────────────────────────────
function useAnimatedCounter(target: number, duration = 2000, startOnMount = false) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(startOnMount);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    let raf: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, started]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStarted(true);
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { count, ref };
}

// ─── Countdown Timer Hook ──────────────────────────────────────
function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date(targetDate).getTime();
    const tick = () => {
      const now = Date.now();
      const diff = Math.max(target - now, 0);
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}

// ─── Grid Pattern Background ───────────────────────────────────
const gridPatternStyle = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M0 0h60v60H0z' fill='none' stroke='rgba(34,211,238,0.06)' stroke-width='0.5'/%3E%3C/svg%3E")`,
};

const circuitPatternStyle = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='50' cy='50' r='1.5' fill='rgba(139,92,246,0.12)'/%3E%3Cpath d='M50 0v30M50 70v30M0 50h30M70 50h30' fill='none' stroke='rgba(34,211,238,0.07)' stroke-width='0.5'/%3E%3C/svg%3E")`,
};

// ─── Neon Glow Classes ─────────────────────────────────────────
const cyanGlow = 'shadow-[0_0_15px_rgba(34,211,238,0.3)]';
const _violetGlow = 'shadow-[0_0_15px_rgba(139,92,246,0.3)]';
const cyanGlowHover = 'hover:shadow-[0_0_25px_rgba(34,211,238,0.5)]';
const _violetGlowHover = 'hover:shadow-[0_0_25px_rgba(139,92,246,0.5)]';

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function ElectronicsStoreTemplate() {
  const navigate = useUIStore((s) => s.navigate);
  const viewProduct = useUIStore((s) => s.viewProduct);
  const viewCategory = useUIStore((s) => s.viewCategory);

  // ─── Data State ────────────────────────────────────────────
  const [categories, setCategories] = useState<Category[]>([]);
  const [flashDeals, setFlashDeals] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [promoBanners, setPromoBanners] = useState<any[]>([]);

  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [dealsLoading, setDealsLoading] = useState(true);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [bestSellersLoading, setBestSellersLoading] = useState(true);
  const [newArrivalsLoading, setNewArrivalsLoading] = useState(true);
  const [brandsLoading, setBrandsLoading] = useState(true);

  // ─── Hero Slider ───────────────────────────────────────────
  const [currentSlide, setCurrentSlide] = useState(0);
  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  }, []);
  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  // ─── New Gadgets Scroll ────────────────────────────────────
  const gadgetsScrollRef = useRef<HTMLDivElement>(null);
  const scrollGadgets = (direction: 'left' | 'right') => {
    if (!gadgetsScrollRef.current) return;
    const scrollAmount = 320;
    gadgetsScrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // ─── Newsletter ────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // ─── Fetch Data ────────────────────────────────────────────
  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setCategoriesLoading(false);
      })
      .catch(() => setCategoriesLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/flash-deals')
      .then((r) => r.json())
      .then((data) => {
        setFlashDeals(data.flashDeals || []);
        setDealsLoading(false);
      })
      .catch(() => setDealsLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/products?featured=true&limit=8')
      .then((r) => r.json())
      .then((data) => {
        setFeaturedProducts(data.products || []);
        setFeaturedLoading(false);
      })
      .catch(() => setFeaturedLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/products?bestSeller=true&limit=8')
      .then((r) => r.json())
      .then((data) => {
        setBestSellers(data.products || []);
        setBestSellersLoading(false);
      })
      .catch(() => setBestSellersLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/products?newArrival=true&limit=8')
      .then((r) => r.json())
      .then((data) => {
        setNewArrivals(data.products || []);
        setNewArrivalsLoading(false);
      })
      .catch(() => setNewArrivalsLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/brands')
      .then((r) => r.json())
      .then((data) => {
        setBrands(data.brands || []);
        setBrandsLoading(false);
      })
      .catch(() => setBrandsLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/cms/homepages')
      .then((r) => r.json())
      .then((data) => {
        setTestimonials(data.testimonials || []);
        setPromoBanners(data.promoBanners || []);
      })
      .catch(() => {});
  }, []);

  // ═══════════════════════════════════════════════════════════
  // SECTION 1: HERO
  // ═══════════════════════════════════════════════════════════
  const renderHero = () => (
    <section className="relative overflow-hidden min-h-[600px] md:min-h-[700px] flex items-center">
      {/* Animated Gradient Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className={`absolute inset-0 bg-gradient-to-br ${heroSlides[currentSlide].gradient}`}
        />
      </AnimatePresence>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0" style={gridPatternStyle} />

      {/* Circuit Pattern Overlay */}
      <div className="absolute inset-0" style={circuitPatternStyle} />

      {/* Floating Glow Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-blue-500/8 rounded-full blur-2xl" />

      {/* Horizontal Neon Lines */}
      <div className="absolute top-20 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
      <div className="absolute bottom-32 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-400/20 to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          {/* Left: Text Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-6">
                <Zap className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Latest Tech Deals
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                {heroSlides[currentSlide].title.split(' ').map((word, i) => (
                  <span key={i}>
                    {i === Math.floor(heroSlides[currentSlide].title.split(' ').length / 2) ? (
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">
                        {word}{' '}
                      </span>
                    ) : (
                      <>{word} </>
                    )}
                  </span>
                ))}
              </h1>

              <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-lg">
                {heroSlides[currentSlide].subtitle}
              </p>

              <div className="flex flex-wrap gap-4">
                <Button
                  className="bg-cyan-500 hover:bg-cyan-400 text-gray-900 font-bold px-8 py-3 text-base rounded-lg shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] transition-all duration-300"
                  onClick={() => navigate('shop')}
                >
                  {heroSlides[currentSlide].cta1}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  className="border-violet-400/50 text-violet-300 hover:bg-violet-500/10 hover:border-violet-400 px-8 py-3 text-base rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.2)] hover:shadow-[0_0_25px_rgba(139,92,246,0.4)] transition-all duration-300"
                  onClick={() => navigate('shop')}
                >
                  {heroSlides[currentSlide].cta2}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Right: Tech Specs Display */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden md:block"
          >
            <div className="relative">
              {/* Central Device Mockup */}
              <div className="relative mx-auto w-72 h-72 rounded-3xl bg-gradient-to-br from-gray-800/60 to-gray-900/80 border border-cyan-500/20 backdrop-blur-sm p-6 shadow-[0_0_40px_rgba(34,211,238,0.15)]">
                <div className="absolute inset-1 rounded-2xl border border-cyan-500/10" />
                <div className="flex flex-col items-center justify-center h-full">
                  <Cpu className="h-16 w-16 text-cyan-400 mb-4 animate-pulse" />
                  <div className="text-center">
                    <p className="text-cyan-300 text-sm font-semibold uppercase tracking-wider mb-1">
                      Power Inside
                    </p>
                    <p className="text-white text-2xl font-bold">Ultra Chip</p>
                    <p className="text-gray-400 text-xs mt-1">Next Generation</p>
                  </div>
                </div>
              </div>

              {/* Floating Spec Cards */}
              {techSpecs.map((spec, i) => {
                const positions = [
                  'top-0 -right-16',
                  '-top-4 -left-20',
                  'bottom-4 -right-20',
                  'bottom-0 -left-16',
                ];
                return (
                  <motion.div
                    key={spec.label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.15 }}
                    className={`absolute ${positions[i]} bg-gray-900/80 border border-cyan-500/20 rounded-xl px-3 py-2 backdrop-blur-sm ${cyanGlow}`}
                  >
                    <div className="flex items-center gap-2">
                      <spec.icon className="h-4 w-4 text-cyan-400" />
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase">{spec.label}</p>
                        <p className="text-xs font-semibold text-white">{spec.value}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Decorative Neon Ring */}
              <div className="absolute inset-0 -m-8 rounded-full border border-cyan-500/5 animate-spin" style={{ animationDuration: '30s' }} />
              <div className="absolute inset-0 -m-16 rounded-full border border-violet-500/5 animate-spin" style={{ animationDuration: '45s', animationDirection: 'reverse' }} />
            </div>
          </motion.div>
        </div>

        {/* Slider Navigation */}
        <div className="flex items-center gap-3 mt-10">
          <button
            onClick={prevSlide}
            className="p-2 rounded-full border border-gray-600 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === currentSlide
                    ? 'w-8 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]'
                    : 'w-2 bg-gray-600 hover:bg-gray-500'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={nextSlide}
            className="p-2 rounded-full border border-gray-600 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 2: STATS COUNTER
  // ═══════════════════════════════════════════════════════════
  const renderStats = () => (
    <section className="relative bg-gray-950 py-16 overflow-hidden">
      <div className="absolute inset-0" style={gridPatternStyle} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {statsData.map((stat, i) => {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const { count, ref } = useAnimatedCounter(stat.value, 2000);
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                ref={ref}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-gray-900/50 border border-cyan-500/10 backdrop-blur-sm hover:border-cyan-500/30 transition-all duration-300 group"
              >
                <div className="p-3 rounded-xl bg-cyan-500/10 mb-4 group-hover:bg-cyan-500/20 transition-colors">
                  <Icon className="h-7 w-7 text-cyan-400" />
                </div>
                <div className="text-3xl md:text-4xl font-extrabold text-white mb-1">
                  {count}
                  <span className="text-cyan-400">{stat.suffix}</span>
                </div>
                <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 3: CATEGORIES
  // ═══════════════════════════════════════════════════════════
  const renderCategories = () => (
    <section className="bg-gray-900 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Shop by <span className="text-cyan-400">Category</span>
            </h2>
            <p className="text-gray-400 mt-1">Explore our tech categories</p>
          </div>
          <button
            className="hidden sm:flex items-center gap-1 text-cyan-400 font-medium text-sm hover:gap-2 transition-all"
            onClick={() => navigate('shop')}
          >
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Grid */}
        {categoriesLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="bg-gray-800/50 border-gray-700/50 p-6 flex flex-col items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full bg-gray-700" />
                <Skeleton className="h-4 w-20 bg-gray-700" />
              </Card>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No categories found</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 12).map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className="group bg-gray-800/40 border border-gray-700/30 backdrop-blur-sm p-5 flex flex-col items-center gap-3 cursor-pointer hover:border-cyan-500/40 hover:bg-gray-800/70 transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]"
                  onClick={() => viewCategory(cat.slug)}
                >
                  <div className="p-3 rounded-xl bg-gray-700/40 group-hover:bg-cyan-500/10 transition-colors duration-300">
                    {categoryIconMap[cat.slug] || categoryIconMap.default}
                  </div>
                  <h3 className="text-sm font-semibold text-gray-200 group-hover:text-cyan-300 transition-colors text-center">
                    {cat.name}
                  </h3>
                  {(cat as any).productCount !== undefined && (
                    <p className="text-xs text-gray-500">{(cat as any).productCount} Products</p>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 4: DEALS ZONE
  // ═══════════════════════════════════════════════════════════
  const renderDealsZone = () => (
    <section className="relative bg-gray-950 py-16 md:py-20 overflow-hidden">
      <div className="absolute inset-0" style={circuitPatternStyle} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-500/20">
              <Zap className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">
                Flash <span className="text-red-400">Deals</span>
              </h2>
              <p className="text-gray-400 mt-0.5">Limited time offers</p>
            </div>
          </div>
          <button
            className="hidden sm:flex items-center gap-1 text-cyan-400 font-medium text-sm hover:gap-2 transition-all"
            onClick={() => navigate('shop')}
          >
            All Deals <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Deals Grid */}
        {dealsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="bg-gray-800/50 border-gray-700/50 overflow-hidden">
                <Skeleton className="aspect-square bg-gray-700" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-gray-700" />
                  <Skeleton className="h-6 w-1/2 bg-gray-700" />
                </div>
              </Card>
            ))}
          </div>
        ) : flashDeals.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No flash deals available right now</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {flashDeals.slice(0, 8).map((deal, i) => (
              <FlashDealCard key={deal.id} deal={deal} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 5: FEATURED TECH
  // ═══════════════════════════════════════════════════════════
  const renderFeaturedTech = () => (
    <section className="bg-gray-900 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Featured <span className="text-cyan-400">Tech</span>
            </h2>
            <p className="text-gray-400 mt-1">Handpicked top-rated products</p>
          </div>
          <button
            className="hidden sm:flex items-center gap-1 text-cyan-400 font-medium text-sm hover:gap-2 transition-all"
            onClick={() => navigate('shop')}
          >
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Products Grid */}
        {featuredLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="bg-gray-800/50 border-gray-700/50 overflow-hidden">
                <Skeleton className="aspect-square bg-gray-700" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-3 w-1/2 bg-gray-700" />
                  <Skeleton className="h-4 w-3/4 bg-gray-700" />
                  <Skeleton className="h-5 w-1/2 bg-gray-700" />
                </div>
              </Card>
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No featured products yet</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl overflow-hidden border border-gray-700/30 bg-gray-800/40 backdrop-blur-sm hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.1)] transition-all duration-300"
              >
                <ProductCard product={product as any} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 6: SPEC BANNER
  // ═══════════════════════════════════════════════════════════
  const renderSpecBanner = () => {
    const banners =
      promoBanners.length >= 2
        ? promoBanners.slice(0, 2)
        : [
            {
              id: '1',
              title: 'Gaming Week Special',
              subtitle: 'Save up to 35% on gaming laptops & accessories',
              cta: 'Shop Gaming',
              gradient: 'from-cyan-900/80 via-blue-900/80 to-violet-900/80',
            },
            {
              id: '2',
              title: 'Smart Home Bundle',
              subtitle: 'Build your smart home for less. Bundle & save 25%',
              cta: 'Explore Smart Home',
              gradient: 'from-violet-900/80 via-purple-900/80 to-indigo-900/80',
            },
          ];

    return (
      <section className="bg-gray-950 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {banners.map((banner: any, i: number) => (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${banner.gradient} p-8 md:p-10 min-h-[220px] flex flex-col justify-between border border-cyan-500/10 ${cyanGlowHover} transition-shadow duration-300`}
                style={circuitPatternStyle}
              >
                <div className="relative z-10">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                    {banner.title}
                  </h3>
                  <p className="text-gray-300 text-sm md:text-base mb-6 max-w-xs">
                    {banner.subtitle}
                  </p>
                  <Button
                    className="bg-cyan-500 hover:bg-cyan-400 text-gray-900 font-bold rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.3)] hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] transition-all duration-300"
                    onClick={() => navigate('shop')}
                  >
                    {banner.cta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                {/* Decorative Glow */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-2xl" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // ═══════════════════════════════════════════════════════════
  // SECTION 7: BEST SELLERS
  // ═══════════════════════════════════════════════════════════
  const renderBestSellers = () => (
    <section className="bg-gray-900 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Best <span className="text-violet-400">Sellers</span>
            </h2>
            <p className="text-gray-400 mt-1">Top picks loved by thousands</p>
          </div>
          <button
            className="hidden sm:flex items-center gap-1 text-cyan-400 font-medium text-sm hover:gap-2 transition-all"
            onClick={() => navigate('shop')}
          >
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Grid */}
        {bestSellersLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="bg-gray-800/50 border-gray-700/50 overflow-hidden">
                <Skeleton className="aspect-square bg-gray-700" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-3 w-1/2 bg-gray-700" />
                  <Skeleton className="h-4 w-3/4 bg-gray-700" />
                  <Skeleton className="h-5 w-1/2 bg-gray-700" />
                </div>
              </Card>
            ))}
          </div>
        ) : bestSellers.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No best sellers yet</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {bestSellers.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl overflow-hidden border border-gray-700/30 bg-gray-800/40 backdrop-blur-sm hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)] transition-all duration-300"
              >
                <ProductCard product={product as any} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 8: NEW GADGETS (Horizontal Scroll)
  // ═══════════════════════════════════════════════════════════
  const renderNewGadgets = () => (
    <section className="bg-gray-950 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              New <span className="text-cyan-400">Gadgets</span>
            </h2>
            <p className="text-gray-400 mt-1">Just arrived — be the first</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollGadgets('left')}
              className="p-2 rounded-full border border-gray-700 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scrollGadgets('right')}
              className="p-2 rounded-full border border-gray-700 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Scroll Container */}
        {newArrivalsLoading ? (
          <div className="flex gap-5 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="flex-shrink-0 w-64 bg-gray-800/50 border-gray-700/50 overflow-hidden">
                <Skeleton className="aspect-square bg-gray-700" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-gray-700" />
                  <Skeleton className="h-5 w-1/2 bg-gray-700" />
                </div>
              </Card>
            ))}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No new gadgets yet</div>
        ) : (
          <div
            ref={gadgetsScrollRef}
            className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-800"
            style={{ scrollbarWidth: 'thin' }}
          >
            {newArrivals.map((product, i) => {
              const discount = getDiscountPercent(product.price, product.comparePrice || 0);
              const imageSrc = getProductImage(product.mainImage, product.images, i);
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex-shrink-0 w-56 md:w-64 group"
                >
                  <Card
                    className="bg-gray-800/40 border border-gray-700/30 backdrop-blur-sm overflow-hidden cursor-pointer hover:border-cyan-500/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.1)] transition-all duration-300"
                    onClick={() => viewProduct(product.slug)}
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-gray-900">
                      <Image
                        src={imageSrc}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="256px"
                      />
                      {/* New Badge */}
                      <Badge className="absolute top-2 left-2 bg-cyan-500 hover:bg-cyan-400 text-gray-900 font-bold text-xs shadow-[0_0_10px_rgba(34,211,238,0.4)]">
                        <Zap className="h-3 w-3 mr-1" />
                        NEW
                      </Badge>
                      {discount > 0 && (
                        <Badge className="absolute top-2 right-2 bg-violet-500 hover:bg-violet-400 text-white font-bold text-xs shadow-[0_0_10px_rgba(139,92,246,0.4)]">
                          -{discount}%
                        </Badge>
                      )}
                    </div>
                    {/* Content */}
                    <div className="p-4 space-y-2">
                      <h3 className="text-sm font-semibold text-gray-200 group-hover:text-cyan-300 transition-colors line-clamp-2 leading-tight min-h-[2.5rem]">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-cyan-400">
                          {formatPriceShort(product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-xs text-gray-500 line-through">
                            {formatPriceShort(product.comparePrice)}
                          </span>
                        )}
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
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 9: BRAND PARTNERS
  // ═══════════════════════════════════════════════════════════
  const renderBrandPartners = () => (
    <section className="bg-gray-900 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            Trusted <span className="text-violet-400">Brands</span>
          </h2>
          <p className="text-gray-400 mt-1">Shop from the world&apos;s leading tech brands</p>
        </div>

        {/* Brands Grid */}
        {brandsLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="bg-gray-800/50 border-gray-700/50 p-6 flex items-center justify-center">
                <Skeleton className="h-8 w-20 bg-gray-700" />
              </Card>
            ))}
          </div>
        ) : brands.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No brands available</div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {brands.slice(0, 12).map((brand, i) => (
              <motion.div
                key={brand.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className="group bg-gray-800/30 border border-gray-700/20 backdrop-blur-sm p-5 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-all duration-300 min-h-[100px]"
                  onClick={() => navigate('shop')}
                >
                  {brand.logo && brand.logo.startsWith('http') ? (
                    <div className="relative w-16 h-10">
                      <Image
                        src={brand.logo}
                        alt={brand.name}
                        fill
                        className="object-contain grayscale group-hover:grayscale-0 transition-all duration-300 opacity-60 group-hover:opacity-100"
                        sizes="64px"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-10 flex items-center justify-center rounded bg-gray-700/40 group-hover:bg-violet-500/10 transition-colors">
                      <span className="text-lg font-bold text-gray-500 group-hover:text-violet-400 transition-colors">
                        {brand.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <p className="text-xs font-medium text-gray-400 group-hover:text-violet-300 transition-colors text-center">
                    {brand.name}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // SECTION 10: CUSTOMER REVIEWS
  // ═══════════════════════════════════════════════════════════
  const renderCustomerReviews = () => {
    const defaultTestimonials = [
      { id: '1', name: 'Rahim Uddin', avatar: '👤', role: 'Verified Buyer', company: 'Dhaka', rating: 5, comment: 'Amazing quality products and super fast delivery. Best online shopping experience!' },
      { id: '2', name: 'Fatima Khan', avatar: '👤', role: 'Regular Customer', company: 'Chittagong', rating: 5, comment: 'Customer service is exceptional and products are always genuine. Highly recommend!' },
      { id: '3', name: 'Kamal Ahmed', avatar: '👤', role: 'Tech Reviewer', company: 'Dhaka', rating: 5, comment: 'Best electronics store with authentic products. Warranty support is excellent.' },
      { id: '4', name: 'Nusrat Jahan', avatar: '👤', role: 'Gadget Enthusiast', company: 'Rajshahi', rating: 4, comment: 'Great selection of gadgets and accessories. Quick shipping and good packaging.' },
      { id: '5', name: 'Arif Hossain', avatar: '👤', role: 'Business Buyer', company: 'Sylhet', rating: 5, comment: 'Great wholesale prices and reliable delivery. My go-to platform for business supplies.' },
      { id: '6', name: 'Sharmin Akter', avatar: '👤', role: 'Smart Home Lover', company: 'Khulna', rating: 4, comment: 'Amazing smart home products. Setup guides are very helpful for beginners.' },
    ];
    const reviews = testimonials.length > 0 ? testimonials : defaultTestimonials;

    return (
      <section className="relative bg-gray-950 py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0" style={gridPatternStyle} />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              What Our <span className="text-cyan-400">Customers</span> Say
            </h2>
            <p className="text-gray-400 mt-1">Real reviews from real tech enthusiasts</p>
          </div>

          {/* Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.slice(0, 6).map((review: any, i: number) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="bg-gray-800/30 border border-gray-700/20 backdrop-blur-sm p-6 hover:border-cyan-500/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.08)] transition-all duration-300 h-full">
                  {/* Stars */}
                  <div className="flex items-center gap-0.5 mb-4">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star
                        key={si}
                        className={`h-4 w-4 ${
                          si < (review.rating || 0)
                            ? 'fill-cyan-400 text-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.4)]'
                            : 'text-gray-600'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comment */}
                  <p className="text-gray-300 text-sm leading-relaxed mb-5">
                    &ldquo;{review.comment}&rdquo;
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 mt-auto">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/20 flex items-center justify-center text-sm">
                      {review.avatar || '👤'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{review.name}</p>
                      <p className="text-xs text-gray-500">
                        {review.role} &middot; {review.company}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // ═══════════════════════════════════════════════════════════
  // SECTION 11: NEWSLETTER
  // ═══════════════════════════════════════════════════════════
  const renderNewsletter = () => (
    <section className="bg-gray-900 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-2xl overflow-hidden"
        >
          {/* Neon gradient border */}
          <div className="absolute inset-0 rounded-2xl p-px bg-gradient-to-r from-cyan-500 via-violet-500 to-cyan-500">
            <div className="w-full h-full rounded-2xl bg-gray-900" />
          </div>

          <div className="relative z-10 bg-gray-900 rounded-2xl p-8 md:p-12">
            <div className="absolute inset-0" style={gridPatternStyle} />

            {/* Decorative Glows */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl" />

            <div className="relative z-10 max-w-2xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-6">
                <Mail className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-xs font-medium text-cyan-300 uppercase tracking-wider">
                  Newsletter
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Stay Ahead of the <span className="text-cyan-400">Curve</span>
              </h2>
              <p className="text-gray-400 mb-8">
                Subscribe to get exclusive deals, early access to new products, and tech insights delivered to your inbox.
              </p>

              {subscribed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-center gap-2 p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20"
                >
                  <Shield className="h-5 w-5 text-cyan-400" />
                  <span className="text-cyan-300 font-semibold">You&apos;re subscribed! Welcome aboard.</span>
                </motion.div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (email.trim()) setSubscribed(true);
                  }}
                  className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                >
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="flex-1 bg-gray-800/50 border-gray-700/50 text-white placeholder:text-gray-500 focus:border-cyan-500/50 focus:ring-cyan-500/20 rounded-lg h-12"
                  />
                  <Button
                    type="submit"
                    className="bg-cyan-500 hover:bg-cyan-400 text-gray-900 font-bold rounded-lg h-12 px-6 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] transition-all duration-300"
                  >
                    Subscribe
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              )}

              {/* Trust Indicators */}
              <div className="flex items-center justify-center gap-6 mt-8 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-gray-600" />
                  <span>No spam</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-gray-600" />
                  <span>Exclusive deals</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5 text-gray-600" />
                  <span>Unsubscribe anytime</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );

  // ═══════════════════════════════════════════════════════════
  // RENDER ALL SECTIONS
  // ═══════════════════════════════════════════════════════════
  return (
    <div className="bg-gray-950 text-white">
      {renderHero()}
      {renderStats()}
      {renderCategories()}
      {renderDealsZone()}
      {renderFeaturedTech()}
      {renderSpecBanner()}
      {renderBestSellers()}
      {renderNewGadgets()}
      {renderBrandPartners()}
      {renderCustomerReviews()}
      {renderNewsletter()}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FLASH DEAL CARD SUB-COMPONENT
// ═══════════════════════════════════════════════════════════════
function FlashDealCard({ deal, index }: { deal: any; index: number }) {
  const viewProduct = useUIStore((s) => s.viewProduct);
  const timeLeft = useCountdown(deal.endDate);
  const product = deal.product;

  const imageSrc = getProductImage(
    product.mainImage,
    product.images,
    index
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
    >
      <Card
        className="group bg-gray-800/40 border border-gray-700/30 backdrop-blur-sm overflow-hidden cursor-pointer hover:border-red-500/30 hover:shadow-[0_0_20px_rgba(239,68,68,0.12)] transition-all duration-300"
        onClick={() => viewProduct(product.slug)}
      >
        {/* Image */}
        <div className="relative aspect-square bg-gray-900">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {/* Discount Badge */}
          <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-400 text-white font-extrabold text-sm shadow-[0_0_12px_rgba(239,68,68,0.5)]">
            -{deal.discountPercent}%
          </Badge>
          {/* Countdown */}
          <div className="absolute bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-sm px-3 py-2 flex items-center justify-center gap-2 border-t border-red-500/20">
            <Clock className="h-3.5 w-3.5 text-red-400" />
            <div className="flex items-center gap-1 text-xs font-mono">
              <span className="bg-gray-800 text-cyan-400 px-1.5 py-0.5 rounded font-bold">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span className="text-gray-500">:</span>
              <span className="bg-gray-800 text-cyan-400 px-1.5 py-0.5 rounded font-bold">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span className="text-gray-500">:</span>
              <span className="bg-gray-800 text-cyan-400 px-1.5 py-0.5 rounded font-bold">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="text-sm font-semibold text-gray-200 group-hover:text-cyan-300 transition-colors line-clamp-2 leading-tight min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Sold Progress */}
          {deal.maxQuantity && deal.maxQuantity > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Sold</span>
                <span className="text-cyan-400 font-medium">
                  {deal.soldPercentage}%
                </span>
              </div>
              <Progress
                value={deal.soldPercentage}
                className="h-1.5 bg-gray-700 [&>div]:bg-gradient-to-r [&>div]:from-cyan-500 [&>div]:to-violet-500"
              />
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-cyan-400">
              {formatPriceShort(product.discountPrice || product.price)}
            </span>
            <span className="text-xs text-gray-500 line-through">
              {formatPriceShort(product.comparePrice || product.price)}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
