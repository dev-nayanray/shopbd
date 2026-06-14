'use client';

import { motion } from 'framer-motion';
import { Award } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { Brand } from '@/types';

export default function BrandShowcase() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/brands')
      .then((r) => r.json())
      .then((data) => {
        setBrands(data.brands || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Award className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            <h2 className="text-2xl md:text-3xl font-bold">Trusted Brands</h2>
          </div>
          <p className="text-muted-foreground">We partner with the best brands to bring you quality products</p>
        </div>

        {/* Brands Grid */}
        {loading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {brands.map((brand, idx) => (
              <motion.div
                key={brand.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group"
              >
                <div className="flex flex-col items-center justify-center p-4 rounded-xl border bg-white/80 dark:bg-gray-900/80 backdrop-blur hover:shadow-lg hover:border-amber-300 dark:hover:border-amber-700 transition-all duration-300 h-24">
                  {brand.logo ? (
                    <Image
                      src={brand.logo}
                      alt={brand.name}
                      width={80}
                      height={40}
                      className="object-contain max-h-10 group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-bold text-muted-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                        {brand.name}
                      </span>
                      {(brand as any).productCount > 0 && (
                        <span className="text-[10px] text-muted-foreground">
                          {(brand as any).productCount} products
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
