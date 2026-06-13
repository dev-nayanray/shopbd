'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Zap, ChevronLeft, ChevronRight, ShoppingBag, Truck, Shield, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/stores/ui-store';

const slides = [
  {
    title: 'Discover Premium Products at Unbeatable Prices',
    subtitle: 'Bangladesh\'s leading online store for electronics, fashion, home & living, and more. Quality products delivered to your doorstep.',
    cta1: 'Shop Now',
    cta2: 'View Deals',
    gradient: 'from-amber-600 via-orange-500 to-amber-700',
    accent: 'bg-amber-500/20',
  },
  {
    title: 'Mega Electronics Sale - Up to 40% Off',
    subtitle: 'Smartphones, laptops, gadgets and more. Top brands at the best prices in Bangladesh.',
    cta1: 'Shop Electronics',
    cta2: 'Browse All',
    gradient: 'from-orange-600 via-red-500 to-orange-700',
    accent: 'bg-red-500/20',
  },
  {
    title: 'New Fashion Collection Just Arrived',
    subtitle: 'Explore the latest trends in fashion. Traditional & modern styles for everyone. Free delivery on orders over ৳2,000.',
    cta1: 'Explore Fashion',
    cta2: 'See New Arrivals',
    gradient: 'from-rose-600 via-pink-500 to-rose-700',
    accent: 'bg-pink-500/20',
  },
];

const features = [
  { icon: Truck, label: 'Free Delivery', desc: 'On orders ৳2,000+' },
  { icon: Shield, label: 'Secure Payment', desc: '100% protected' },
  { icon: RotateCcw, label: 'Easy Returns', desc: '7-day policy' },
  { icon: ShoppingBag, label: 'Best Prices', desc: 'Guaranteed' },
];

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useUIStore((s) => s.navigate);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <section className="relative">
      {/* Main Hero */}
      <div className={`relative overflow-hidden bg-gradient-to-r ${slides[currentSlide].gradient}`}>
        {/* Decorative Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/5 blur-3xl" />
          {/* Floating shapes */}
          <motion.div
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 right-[15%] w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm hidden lg:block"
          />
          <motion.div
            animate={{ y: [0, 15, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-32 right-[25%] w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm hidden lg:block"
          />
          <motion.div
            animate={{ y: [0, -10, 0], x: [0, 10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute top-40 left-[10%] w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-sm hidden lg:block"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 lg:py-32 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium mb-6"
              >
                <Zap className="h-4 w-4" />
                <span>Limited Time Offers</span>
              </motion.div>

              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
                {slides[currentSlide].title}
              </h1>

              <p className="text-white/80 text-base md:text-lg mb-8 leading-relaxed">
                {slides[currentSlide].subtitle}
              </p>

              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="bg-white text-amber-700 hover:bg-gray-100 font-semibold rounded-full px-8"
                  onClick={() => navigate('shop')}
                >
                  {slides[currentSlide].cta1}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/50 text-white hover:bg-white/10 font-semibold rounded-full px-8"
                  onClick={() => navigate('shop', { filter: 'deals' })}
                >
                  {slides[currentSlide].cta2}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Slide Controls */}
          <div className="flex items-center gap-3 mt-10">
            <button
              onClick={prevSlide}
              className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'
                }`}
              />
            ))}
            <button
              onClick={nextSlide}
              className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Feature Strip */}
      <div className="bg-white dark:bg-gray-900 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                  <feature.icon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{feature.label}</p>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
