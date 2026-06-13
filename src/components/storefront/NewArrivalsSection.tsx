'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useUIStore } from '@/stores/ui-store';
import { formatPriceShort, getDiscountPercent, getProductImage } from '@/lib/utils-ecommerce';
import type { Product } from '@/types';

export default function NewArrivalsSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useUIStore((s) => s.navigate);
  const viewProduct = useUIStore((s) => s.viewProduct);

  useEffect(() => {
    fetch('/api/products?newArrival=true&limit=8')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <section className="py-12 md:py-16 bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">New Arrivals</h2>
              <p className="text-muted-foreground text-sm">Fresh products just added</p>
            </div>
          </div>
          <button
            className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium text-sm hover:gap-2 transition-all"
            onClick={() => navigate('shop', { filter: 'new' })}
          >
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* New Arrivals Horizontal Scroll */}
        {loading ? (
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="min-w-[200px] max-w-[220px] shrink-0 space-y-3">
                <Skeleton className="aspect-[3/4] rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-5 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x scrollbar-thin">
            {products.map((product, idx) => {
              const discount = getDiscountPercent(product.price, product.comparePrice || 0);
              const imageSrc = getProductImage(product.mainImage, product.images, product.name.length);

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="min-w-[200px] max-w-[220px] shrink-0 snap-start"
                >
                  <Card
                    className="overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer bg-white dark:bg-gray-900/80 backdrop-blur"
                    onClick={() => viewProduct(product.slug)}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <Image
                        src={imageSrc}
                        alt={product.name}
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-500"
                        sizes="220px"
                      />
                      <Badge className="absolute top-2 left-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold">
                        New
                      </Badge>
                      {discount > 0 && (
                        <Badge className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold">
                          -{discount}%
                        </Badge>
                      )}
                    </div>
                    <div className="p-3 space-y-1">
                      <h3 className="font-medium text-sm line-clamp-2 leading-tight">{product.name}</h3>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {formatPriceShort(product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-xs text-muted-foreground line-through">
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
}
