'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/stores/cart-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import { formatPriceShort, getDiscountPercent, getStarRating, getProductImage } from '@/lib/utils-ecommerce';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product & { avgRating?: number; reviewCount?: number; discountPrice?: number };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const isInWishlist = useWishlistStore((s) => s.isInWishlist);
  const addWishlistItem = useWishlistStore((s) => s.addItem);
  const removeWishlistItem = useWishlistStore((s) => s.removeItem);
  const user = useAuthStore((s) => s.user);
  const viewProduct = useUIStore((s) => s.viewProduct);

  const inWishlist = isInWishlist(product.id);
  const discount = getDiscountPercent(product.price, product.comparePrice || 0);
  const effectiveDiscount = product.discountPrice
    ? Math.round(((product.comparePrice || product.price) - product.discountPrice) / (product.comparePrice || product.price) * 100)
    : discount;
  const displayPrice = product.discountPrice || product.price;
  const rating = product.avgRating || (product.reviews?.length ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length : 0);
  const stars = getStarRating(rating);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (user) {
      await addItem(user.id, product as Product, null, 1);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    if (inWishlist) {
      await removeWishlistItem(user.id, product.id);
    } else {
      await addWishlistItem(user.id, product.id);
    }
  };

  const imageSrc = getProductImage(product.mainImage, product.images, product.name.length);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group"
    >
      <Card
        className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 bg-white dark:bg-gray-900/80 backdrop-blur cursor-pointer"
        onClick={() => viewProduct(product.slug)}
      >
        {/* Image Section */}
        <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
          {!isImageLoaded && (
            <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />
          )}
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className={`object-cover transition-transform duration-500 group-hover:scale-110 ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setIsImageLoaded(true)}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {effectiveDiscount > 0 && (
              <Badge className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold">
                -{effectiveDiscount}%
              </Badge>
            )}
            {product.isNewArrival && (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold">
                New
              </Badge>
            )}
            {product.isBestSeller && !product.isNewArrival && (
              <Badge className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold">
                Best Seller
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-full shadow-md bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800"
              onClick={handleWishlist}
            >
              <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
          </div>

          {/* Add to Cart Overlay */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <Button
              className="w-full rounded-none bg-amber-600 hover:bg-amber-700 text-white font-semibold h-10"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-3 space-y-1.5">
          {/* Category */}
          {product.category && (
            <p className="text-xs text-muted-foreground truncate">{product.category.name}</p>
          )}

          {/* Name */}
          <h3 className="font-medium text-sm leading-tight line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating */}
          {rating > 0 && (
            <div className="flex items-center gap-1">
              <div className="flex items-center">
                {Array.from({ length: stars.full }).map((_, i) => (
                  <Star key={`full-${i}`} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
                {stars.half && <Star key="half" className="h-3 w-3 fill-amber-400/50 text-amber-400" />}
                {Array.from({ length: stars.empty }).map((_, i) => (
                  <Star key={`empty-${i}`} className="h-3 w-3 text-gray-300 dark:text-gray-600" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.reviewCount || product.reviews?.length || 0})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-amber-600 dark:text-amber-400">
              {formatPriceShort(displayPrice)}
            </span>
            {(product.comparePrice || product.discountPrice) && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPriceShort(product.comparePrice || product.price)}
              </span>
            )}
          </div>

          {/* Stock Status */}
          {product.stock <= 0 && (
            <p className="text-xs text-red-500 font-medium">Out of Stock</p>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <p className="text-xs text-orange-500 font-medium">Only {product.stock} left</p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
