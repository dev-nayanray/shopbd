'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Zap, ShoppingCart, Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartStore } from '@/stores/cart-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import { formatPriceShort, getProductImage } from '@/lib/utils-ecommerce';

interface FlashDealItem {
  id: string;
  discountPercent: number;
  endDate: string;
  maxQuantity: number | null;
  soldQuantity: number;
  soldPercentage: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice: number | null;
    mainImage: string | null;
    images: string[];
    discountPrice: number;
  };
}

function CountdownTimer({ endDate }: { endDate: string }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) return;
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  return (
    <div className="flex items-center gap-1.5">
      {[
        { val: timeLeft.hours, label: 'H' },
        { val: timeLeft.minutes, label: 'M' },
        { val: timeLeft.seconds, label: 'S' },
      ].map((item, i) => (
        <div key={i} className="flex items-center gap-1">
          <div className="bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded px-2 py-1 text-sm font-mono font-bold min-w-[2rem] text-center">
            {String(item.val).padStart(2, '0')}
          </div>
          {i < 2 && <span className="text-gray-400 font-bold">:</span>}
        </div>
      ))}
    </div>
  );
}

export default function FlashDealsSection() {
  const [deals, setDeals] = useState<FlashDealItem[]>([]);
  const [loading, setLoading] = useState(true);

  const addItem = useCartStore((s) => s.addItem);
  const isInWishlist = useWishlistStore((s) => s.isInWishlist);
  const addWishlistItem = useWishlistStore((s) => s.addItem);
  const removeWishlistItem = useWishlistStore((s) => s.removeItem);
  const user = useAuthStore((s) => s.user);
  const viewProduct = useUIStore((s) => s.viewProduct);

  useEffect(() => {
    fetch('/api/flash-deals')
      .then((r) => r.json())
      .then((data) => {
        setDeals(data.flashDeals || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleAddToCart = async (e: React.MouseEvent, deal: FlashDealItem) => {
    e.preventDefault();
    e.stopPropagation();
    if (user) {
      await addItem(user.id, deal.product as any, null, 1);
    }
  };

  const handleWishlist = async (e: React.MouseEvent, deal: FlashDealItem) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    if (isInWishlist(deal.product.id)) {
      await removeWishlistItem(user.id, deal.product.id);
    } else {
      await addWishlistItem(user.id, deal.product.id);
    }
  };

  const earliestEnd = deals.length > 0 ? deals[0].endDate : '';

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Zap className="h-5 w-5 text-red-500 fill-red-500" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Flash Deals</h2>
              <p className="text-muted-foreground text-sm">Hurry, limited time offers!</p>
            </div>
          </div>
          {earliestEnd && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted-foreground">Ends in:</span>
              <CountdownTimer endDate={earliestEnd} />
            </div>
          )}
        </div>

        {/* Deals */}
        {loading ? (
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-[260px] max-w-[280px] shrink-0 space-y-3">
                <Skeleton className="aspect-square rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        ) : deals.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Zap className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No active flash deals right now. Check back soon!</p>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x scrollbar-thin">
            {deals.map((deal, idx) => (
              <motion.div
                key={deal.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="min-w-[260px] max-w-[280px] shrink-0 snap-start"
              >
                <Card
                  className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer bg-white dark:bg-gray-900/80 backdrop-blur"
                  onClick={() => viewProduct(deal.product.slug)}
                >
                  {/* Image */}
                  <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <Image
                      src={getProductImage(deal.product.mainImage, deal.product.images, deal.product.name.length)}
                      alt={deal.product.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="280px"
                    />
                    <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 text-white font-bold">
                      -{deal.discountPercent}%
                    </Badge>
                    <div className="absolute top-2 right-2">
                      <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8 rounded-full shadow-md bg-white/90 dark:bg-gray-800/90"
                        onClick={(e) => handleWishlist(e, deal)}
                      >
                        <Heart className={`h-4 w-4 ${isInWishlist(deal.product.id) ? 'fill-red-500 text-red-500' : ''}`} />
                      </Button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-3 space-y-2">
                    <h3 className="font-medium text-sm line-clamp-2 leading-tight">
                      {deal.product.name}
                    </h3>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg text-red-500 dark:text-red-400">
                        {formatPriceShort(deal.product.discountPrice)}
                      </span>
                      <span className="text-sm text-muted-foreground line-through">
                        {formatPriceShort(deal.product.price)}
                      </span>
                    </div>

                    {/* Sold Progress */}
                    {deal.maxQuantity && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{deal.soldQuantity} sold</span>
                          <span>{deal.maxQuantity} total</span>
                        </div>
                        <Progress value={deal.soldPercentage} className="h-2" />
                      </div>
                    )}

                    <Button
                      className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold h-9"
                      onClick={(e) => handleAddToCart(e, deal)}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
