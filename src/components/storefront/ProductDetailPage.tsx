'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Share2,
  Copy,
  Check,
  ChevronRight,
  Truck,
  RotateCcw,
  Shield,
  ZoomIn,
  X,
  ThumbsUp,
  Package,
  Loader2,
  Image as ImageIcon,
  ChevronLeft,
  ExternalLink,
} from 'lucide-react';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  formatPriceShort,
  getDiscountPercent,
  getStarRating,
  formatDate,
  CATEGORY_ICONS,
} from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product, ProductVariation, Review, Category } from '@/types';

// ─── Types ───────────────────────────────────────────────────────────────────

interface RelatedProductItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  mainImage: string | null;
  images: string[];
  avgRating: number;
  reviewCount: number;
  category?: { id: string; name: string; slug: string };
  brand?: { id: string; name: string; slug: string };
}

interface ProductDetailData {
  product: Product & {
    avgRating: number;
    reviewCount: number;
    discountPrice: number | null;
    flashDeal: { id: string; discountPercent: number; endDate: string } | null;
  };
  relatedProducts: RelatedProductItem[];
}

interface ReviewSummary {
  totalReviews: number;
  avgRating: number;
  distribution: Record<number, number>;
}

// ─── Star Rating Helpers ─────────────────────────────────────────────────────

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  const { full, half, empty } = getStarRating(rating);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: full }).map((_, i) => (
        <Star key={`f${i}`} size={size} className="fill-amber-400 text-amber-400" />
      ))}
      {half && (
        <div className="relative" style={{ width: size, height: size }}>
          <Star size={size} className="text-gray-300 dark:text-gray-600" />
          <div className="absolute inset-0 overflow-hidden w-1/2">
            <Star size={size} className="fill-amber-400 text-amber-400" />
          </div>
        </div>
      )}
      {Array.from({ length: empty }).map((_, i) => (
        <Star key={`e${i}`} size={size} className="text-gray-300 dark:text-gray-600" />
      ))}
    </div>
  );
}

function ClickableStarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={24}
            className={
              star <= (hover || value)
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-300 dark:text-gray-600'
            }
          />
        </button>
      ))}
    </div>
  );
}

// ─── Image Gallery ───────────────────────────────────────────────────────────

function ImageGallery({ images, productName }: { images: string[]; productName: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imageRef = useRef<HTMLDivElement>(null);

  const allImages = images.length > 0 ? images : ['/placeholder.png'];
  const mainImage = allImages[selectedIndex] || '/placeholder.png';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <>
      <div className="flex flex-col gap-3">
        {/* Main Image */}
        <div
          ref={imageRef}
          className="relative aspect-square overflow-hidden rounded-xl border bg-muted cursor-zoom-in group"
          onClick={() => setLightboxOpen(true)}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
        >
          <img
            src={mainImage}
            alt={productName}
            className="h-full w-full object-cover transition-transform duration-200"
            style={
              isZoomed
                ? {
                    transform: 'scale(1.8)',
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  }
                : {}
            }
          />
          <div className="absolute bottom-3 right-3 rounded-full bg-black/50 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="size-4 text-white" />
          </div>
          {allImages.length > 1 && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white">
              <ImageIcon className="size-3" />
              {selectedIndex + 1}/{allImages.length}
            </div>
          )}
        </div>

        {/* Thumbnails */}
        {allImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedIndex(idx)}
                className={`size-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                  selectedIndex === idx
                    ? 'border-amber-500 ring-1 ring-amber-500/30'
                    : 'border-transparent hover:border-amber-300 dark:hover:border-amber-700'
                }`}
              >
                <img
                  src={img}
                  alt={`${productName} ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-none">
          <div className="relative flex items-center justify-center min-h-[50vh] max-h-[80vh]">
            <img
              src={mainImage}
              alt={productName}
              className="max-h-[80vh] w-full object-contain"
            />
            {allImages.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full size-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
                  }}
                >
                  <ChevronLeft className="size-5" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full size-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
                  }}
                >
                  <ChevronRight className="size-5" />
                </Button>
              </>
            )}
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-2 p-3 bg-black overflow-x-auto justify-center">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedIndex(idx)}
                  className={`size-14 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                    selectedIndex === idx
                      ? 'border-amber-500'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${productName} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Review Card ─────────────────────────────────────────────────────────────

function ReviewCard({ review }: { review: Review }) {
  const [helpfulClicked, setHelpfulClicked] = useState(false);

  return (
    <div className="py-4">
      <div className="flex items-start gap-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-semibold text-sm">
          {review.user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{review.user?.name || 'Anonymous'}</span>
            {review.isVerified && (
              <Badge variant="secondary" className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                Verified Purchase
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <StarRating rating={review.rating} size={12} />
            <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
          </div>
          {review.title && (
            <h4 className="font-semibold text-sm mt-1.5">{review.title}</h4>
          )}
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{review.comment}</p>
          {review.images && review.images.length > 0 && (
            <div className="flex gap-2 mt-2">
              {review.images.map((img, idx) => (
                <div key={idx} className="size-16 rounded-md overflow-hidden border bg-muted">
                  <img src={img} alt={`Review image ${idx + 1}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => setHelpfulClicked(true)}
            disabled={helpfulClicked}
            className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400 transition-colors disabled:opacity-50"
          >
            <ThumbsUp className="size-3.5" />
            {helpfulClicked ? 'Thank you!' : `Helpful (${review.helpfulCount})`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Write Review Form ───────────────────────────────────────────────────────

function WriteReviewForm({
  productId,
  onSubmit,
  onCancel,
}: {
  productId: string;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  const { user } = useAuthStore();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user || rating === 0 || !comment.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          userId: user.id,
          rating,
          title: title.trim() || null,
          comment: comment.trim(),
        }),
      });
      if (res.ok) {
        onSubmit();
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card p-4 space-y-4">
      <h4 className="font-semibold">Write a Review</h4>
      <div>
        <label className="text-sm font-medium mb-2 block">Your Rating</label>
        <ClickableStarRating value={rating} onChange={setRating} />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Review Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience"
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
        />
      </div>
      <div>
        <label className="text-sm font-medium mb-1.5 block">Your Review</label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell others about your experience with this product"
          rows={4}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          onClick={handleSubmit}
          disabled={rating === 0 || !comment.trim() || isSubmitting}
          className="bg-amber-500 hover:bg-amber-600 text-white"
        >
          {isSubmitting && <Loader2 className="size-4 mr-1 animate-spin" />}
          Submit Review
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// ─── Related Product Card ────────────────────────────────────────────────────

function RelatedProductCard({ product }: { product: RelatedProductItem }) {
  const { viewProduct } = useUIStore();
  const discount = product.comparePrice
    ? getDiscountPercent(product.price, product.comparePrice)
    : 0;
  const mainImage = product.mainImage || product.images?.[0] || '/placeholder.png';

  return (
    <div
      onClick={() => viewProduct(product.slug)}
      className="flex-shrink-0 w-44 cursor-pointer group"
    >
      <div className="aspect-square overflow-hidden rounded-lg border bg-muted mb-2">
        <img
          src={mainImage}
          alt={product.name}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <h4 className="text-xs font-medium line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
        {product.name}
      </h4>
      <div className="flex items-center gap-1 mt-1">
        <span className="text-sm font-bold">{formatPriceShort(product.price)}</span>
        {discount > 0 && product.comparePrice && (
          <span className="text-[10px] text-muted-foreground line-through">
            {formatPriceShort(product.comparePrice)}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Main Product Detail Page ────────────────────────────────────────────────

export default function ProductDetailPage() {
  const { selectedProductSlug, viewCategory, navigate } = useUIStore();
  const { addItem } = useCartStore();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();
  const { user } = useAuthStore();

  // Product data
  const [data, setData] = useState<ProductDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Reviews data (fetched separately for sorting)
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary>({
    totalReviews: 0,
    avgRating: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [reviewSort, setReviewSort] = useState('newest');
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Product interaction
  const [quantity, setQuantity] = useState(1);
  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | null>(null);
  const [variationAttributes, setVariationAttributes] = useState<Record<string, string>>({});
  const [copiedLink, setCopiedLink] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const reviewsRef = useRef<HTMLDivElement>(null);

  // Fetch product
  useEffect(() => {
    if (!selectedProductSlug) return;
    setIsLoading(true);
    fetch(`/api/products/${selectedProductSlug}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.product) {
          setData(result as ProductDetailData);
          // Auto-select first variation if available
          const product = result.product as Product;
          if (product.variations?.length > 0) {
            setSelectedVariation(product.variations[0]);
            setVariationAttributes(product.variations[0].attributes);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch product:', err))
      .finally(() => setIsLoading(false));
  }, [selectedProductSlug]);

  // Fetch reviews
  useEffect(() => {
    if (!data?.product?.id) return;
    fetch(`/api/reviews?productId=${data.product.id}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.reviews) setReviews(result.reviews);
        if (result.summary) setReviewSummary(result.summary);
      })
      .catch((err) => console.error('Failed to fetch reviews:', err));
  }, [data?.product?.id, showReviewForm]);

  // Sort reviews
  const sortedReviews = React.useMemo(() => {
    const sorted = [...reviews];
    switch (reviewSort) {
      case 'helpful':
        sorted.sort((a, b) => b.helpfulCount - a.helpfulCount);
        break;
      case 'highest':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest':
        sorted.sort((a, b) => a.rating - b.rating);
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }
    return sorted;
  }, [reviews, reviewSort]);

  // Variation matching
  const findMatchingVariation = useCallback(
    (attrs: Record<string, string>) => {
      if (!data?.product?.variations?.length) return null;
      return (
        data.product.variations.find((v) => {
          const vAttrs = v.attributes as Record<string, string>;
          return Object.keys(attrs).every((key) => vAttrs[key] === attrs[key]);
        }) || null
      );
    },
    [data?.product?.variations]
  );

  const handleVariationChange = (attribute: string, value: string) => {
    const newAttrs = { ...variationAttributes, [attribute]: value };
    setVariationAttributes(newAttrs);
    const match = findMatchingVariation(newAttrs);
    setSelectedVariation(match);
  };

  // Available variation attribute options
  const variationAttributeKeys = React.useMemo(() => {
    if (!data?.product?.variations?.length) return [];
    const keys = new Set<string>();
    data.product.variations.forEach((v) => {
      Object.keys(v.attributes as Record<string, string>).forEach((k) => keys.add(k));
    });
    return Array.from(keys);
  }, [data?.product?.variations]);

  const getVariationOptions = (attrKey: string): string[] => {
    if (!data?.product?.variations) return [];
    const options = new Set<string>();
    data.product.variations.forEach((v) => {
      const attrs = v.attributes as Record<string, string>;
      if (attrs[attrKey]) options.add(attrs[attrKey]);
    });
    return Array.from(options);
  };

  // Cart & Wishlist
  const inWishlist = data ? isInWishlist(data.product.id) : false;
  const displayPrice = selectedVariation
    ? selectedVariation.price
    : data?.product.discountPrice || data?.product.price || 0;
  const comparePrice = selectedVariation
    ? selectedVariation.comparePrice
    : data?.product.comparePrice;
  const stockStatus = selectedVariation
    ? selectedVariation.stock
    : data?.product.stock || 0;
  const discount = comparePrice ? getDiscountPercent(displayPrice, comparePrice) : 0;

  const handleAddToCart = async () => {
    if (!data || !user) return;
    setAddingToCart(true);
    try {
      await addItem(user.id, data.product, selectedVariation, quantity);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!data || !user) return;
    await addItem(user.id, data.product, selectedVariation, quantity);
    navigate('cart');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // fallback: do nothing
    }
  };

  const scrollToReviews = () => {
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Skeleton className="h-5 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square rounded-xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="size-16 text-muted-foreground/40 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Product Not Found</h2>
          <p className="text-muted-foreground mb-4">The product you are looking for does not exist or has been removed.</p>
          <Button onClick={() => navigate('shop')} className="bg-amber-500 hover:bg-amber-600 text-white">
            Browse Shop
          </Button>
        </div>
      </div>
    );
  }

  const product = data.product;
  const relatedProducts = data.relatedProducts;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Breadcrumb */}
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                className="cursor-pointer hover:text-amber-600 dark:hover:text-amber-400"
                onClick={() => navigate('home')}
              >
                Home
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {product.category && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    className="cursor-pointer hover:text-amber-600 dark:hover:text-amber-400"
                    onClick={() => viewCategory(product.category!.slug)}
                  >
                    {product.category.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage className="truncate max-w-[200px] sm:max-w-none">
                {product.name}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Product Main Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <ImageGallery
            images={product.images || []}
            productName={product.name}
          />

          {/* Product Details */}
          <div className="flex flex-col">
            {/* Product Name */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight"
            >
              {product.name}
            </motion.h1>

            {/* Rating */}
            <button
              onClick={scrollToReviews}
              className="flex items-center gap-2 mt-2 group"
            >
              <StarRating rating={product.avgRating} />
              <span className="text-sm text-muted-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {product.avgRating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </button>

            {/* Price */}
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl font-bold text-foreground">
                {formatPriceShort(displayPrice)}
              </span>
              {comparePrice && comparePrice > displayPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPriceShort(comparePrice)}
                  </span>
                  <Badge className="bg-emerald-500 text-white text-xs">
                    -{discount}% OFF
                  </Badge>
                </>
              )}
            </div>

            {/* Flash Deal Timer */}
            {product.flashDeal && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-700 dark:text-red-400">
                <span className="font-semibold">Flash Deal!</span>
                <span>{product.flashDeal.discountPercent}% off - Ends {formatDate(product.flashDeal.endDate)}</span>
              </div>
            )}

            {/* Short Description */}
            {product.shortDesc && (
              <p className="text-muted-foreground text-sm mt-4 leading-relaxed">
                {product.shortDesc}
              </p>
            )}

            <Separator className="my-4" />

            {/* Variations */}
            {variationAttributeKeys.length > 0 && (
              <div className="space-y-4 mb-4">
                {variationAttributeKeys.map((attrKey) => (
                  <div key={attrKey}>
                    <label className="text-sm font-medium mb-2 block capitalize">
                      {attrKey}:{' '}
                      <span className="text-amber-600 dark:text-amber-400">
                        {variationAttributes[attrKey] || 'Select'}
                      </span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {getVariationOptions(attrKey).map((option) => {
                        const isSelected = variationAttributes[attrKey] === option;
                        const isColor = /color|colour|colour/i.test(attrKey);

                        if (isColor) {
                          return (
                            <button
                              key={option}
                              onClick={() => handleVariationChange(attrKey, option)}
                              className={`size-9 rounded-full border-2 transition-all ${
                                isSelected
                                  ? 'border-amber-500 ring-2 ring-amber-500/30 scale-110'
                                  : 'border-border hover:border-amber-300'
                              }`}
                              style={{ backgroundColor: option.toLowerCase() }}
                              title={option}
                            />
                          );
                        }

                        return (
                          <Button
                            key={option}
                            variant={isSelected ? 'default' : 'outline'}
                            size="sm"
                            className={
                              isSelected
                                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                                : 'hover:border-amber-300 dark:hover:border-amber-700'
                            }
                            onClick={() => handleVariationChange(attrKey, option)}
                          >
                            {option}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-4">
              <label className="text-sm font-medium">Quantity:</label>
              <div className="flex items-center border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-r-none"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-l-none"
                  onClick={() => setQuantity((q) => Math.min(stockStatus, q + 1))}
                  disabled={quantity >= stockStatus}
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
              <span className="text-xs text-muted-foreground">
                {stockStatus > 0 ? `${stockStatus} available` : 'Out of stock'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 mb-4">
              <Button
                size="lg"
                className="bg-amber-500 hover:bg-amber-600 text-white h-12 text-base"
                onClick={handleAddToCart}
                disabled={stockStatus === 0 || addingToCart}
              >
                {addingToCart ? (
                  <Loader2 className="size-5 mr-2 animate-spin" />
                ) : (
                  <ShoppingCart className="size-5 mr-2" />
                )}
                Add to Cart
              </Button>
              <div className="flex gap-3">
                <Button
                  size="lg"
                  variant="outline"
                  className="flex-1 h-11 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                  onClick={handleBuyNow}
                  disabled={stockStatus === 0}
                >
                  Buy Now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="size-11"
                  onClick={() =>
                    user &&
                    (inWishlist
                      ? removeFromWishlist(user.id, product.id)
                      : addToWishlist(user.id, product.id))
                  }
                >
                  <Heart
                    className={`size-5 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`}
                  />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="size-11"
                  onClick={handleCopyLink}
                >
                  {copiedLink ? (
                    <Check className="size-5 text-emerald-500" />
                  ) : (
                    <Share2 className="size-5" />
                  )}
                </Button>
              </div>
            </div>

            {/* Stock & SKU */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground mb-4">
              <div className="flex items-center gap-1.5">
                <div
                  className={`size-2 rounded-full ${
                    stockStatus > 10
                      ? 'bg-emerald-500'
                      : stockStatus > 0
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                  }`}
                />
                <span>
                  {stockStatus > 10
                    ? 'In Stock'
                    : stockStatus > 0
                      ? `Only ${stockStatus} left`
                      : 'Out of Stock'}
                </span>
              </div>
              <span>SKU: {product.sku}</span>
              {product.brand && <span>Brand: {product.brand.name}</span>}
            </div>

            {/* Shipping Benefits */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border bg-card p-4">
              <div className="flex items-center gap-2.5">
                <Truck className="size-5 text-amber-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium">Free Shipping</p>
                  <p className="text-[11px] text-muted-foreground">Orders over ৳5,000</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="size-5 text-amber-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium">Easy Returns</p>
                  <p className="text-[11px] text-muted-foreground">7-day return policy</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Shield className="size-5 text-amber-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium">Secure Payment</p>
                  <p className="text-[11px] text-muted-foreground">100% protected</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Information Tabs */}
        <div className="mt-12" ref={reviewsRef}>
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full justify-start flex-wrap h-auto gap-1 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="description" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                Description
              </TabsTrigger>
              <TabsTrigger value="specifications" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                Specifications
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                Reviews ({product.reviewCount})
              </TabsTrigger>
              <TabsTrigger value="shipping" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                Shipping & Returns
              </TabsTrigger>
            </TabsList>

            {/* Description Tab */}
            <TabsContent value="description" className="mt-6">
              <div className="rounded-xl border bg-card p-6">
                <div
                  className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            </TabsContent>

            {/* Specifications Tab */}
            <TabsContent value="specifications" className="mt-6">
              <div className="rounded-xl border bg-card p-6">
                {product.attributes && product.attributes.length > 0 ? (
                  <div className="divide-y">
                    {product.attributes.map((attr) => (
                      <div key={attr.id} className="flex py-3 first:pt-0 last:pb-0">
                        <span className="w-1/3 text-sm font-medium text-muted-foreground">
                          {attr.name}
                        </span>
                        <span className="w-2/3 text-sm">{attr.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No specifications available for this product.</p>
                )}
              </div>
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Rating Summary */}
                <div className="rounded-xl border bg-card p-6">
                  <div className="text-center mb-4">
                    <div className="text-4xl font-bold">{reviewSummary.avgRating.toFixed(1)}</div>
                    <StarRating rating={reviewSummary.avgRating} size={18} />
                    <p className="text-sm text-muted-foreground mt-1">
                      Based on {reviewSummary.totalReviews} reviews
                    </p>
                  </div>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewSummary.distribution[star] || 0;
                      const percent =
                        reviewSummary.totalReviews > 0
                          ? (count / reviewSummary.totalReviews) * 100
                          : 0;
                      return (
                        <div key={star} className="flex items-center gap-2 text-sm">
                          <span className="w-3 text-right">{star}</span>
                          <Star size={12} className="fill-amber-400 text-amber-400" />
                          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-amber-400 transition-all"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="w-8 text-xs text-muted-foreground text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                  <Button
                    className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white"
                    onClick={() => setShowReviewForm(true)}
                  >
                    Write a Review
                  </Button>
                </div>

                {/* Review List */}
                <div className="lg:col-span-2">
                  {/* Write Review Form */}
                  <AnimatePresence>
                    {showReviewForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 overflow-hidden"
                      >
                        <WriteReviewForm
                          productId={product.id}
                          onSubmit={() => setShowReviewForm(false)}
                          onCancel={() => setShowReviewForm(false)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Sort */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">
                      Customer Reviews ({reviewSummary.totalReviews})
                    </h3>
                    <Select value={reviewSort} onValueChange={setReviewSort}>
                      <SelectTrigger className="w-[160px] h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="helpful">Most Helpful</SelectItem>
                        <SelectItem value="highest">Highest Rating</SelectItem>
                        <SelectItem value="lowest">Lowest Rating</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Reviews List */}
                  {sortedReviews.length > 0 ? (
                    <div className="divide-y">
                      {sortedReviews.map((review) => (
                        <ReviewCard key={review.id} review={review} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Star className="size-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">No reviews yet. Be the first to review this product!</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Shipping & Returns Tab */}
            <TabsContent value="shipping" className="mt-6">
              <div className="rounded-xl border bg-card p-6 space-y-6">
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Truck className="size-5 text-amber-500" /> Shipping Information
                  </h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Standard shipping: 3-5 business days (৳60)</p>
                    <p>Express shipping: 1-2 business days (৳120)</p>
                    <p>Free shipping on orders over ৳5,000</p>
                    <p>Delivery available across Bangladesh</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <RotateCcw className="size-5 text-amber-500" /> Return Policy
                  </h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>7-day return policy from delivery date</p>
                    <p>Items must be unused and in original packaging</p>
                    <p>Refund processed within 5-7 business days</p>
                    <p>Free return shipping for defective items</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold mb-4">Related Products</h2>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-thin">
              {relatedProducts.map((rp) => (
                <RelatedProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
