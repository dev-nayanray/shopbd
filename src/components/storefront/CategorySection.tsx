'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CATEGORY_ICONS } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Category } from '@/types';

export default function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const viewCategory = useUIStore((s) => s.viewCategory);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">Shop by Category</h2>
            <p className="text-muted-foreground mt-1">Browse our wide range of categories</p>
          </div>
          <button
            className="hidden sm:flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium text-sm hover:gap-2 transition-all"
            onClick={() => useUIStore.getState().navigate('shop')}
          >
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <Card key={i} className="p-6 flex flex-col items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-12" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.map((category, idx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card
                  className="p-5 flex flex-col items-center gap-3 cursor-pointer border-0 shadow-sm hover:shadow-lg hover:scale-[1.03] transition-all duration-300 bg-white/80 dark:bg-gray-900/80 backdrop-blur group"
                  onClick={() => viewCategory(category.slug)}
                >
                  <div className="h-14 w-14 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                    {CATEGORY_ICONS[category.slug] || '🛍️'}
                  </div>
                  <h3 className="font-semibold text-sm text-center">{category.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {(category as any).productCount ?? (category._count?.products ?? 0)} Products
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
