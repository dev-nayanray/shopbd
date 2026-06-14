'use client';

import {
  Star,
  MapPin,
  Phone,
  Globe,
  ExternalLink,
  ShoppingCart,
  Heart,
  Share2,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Instagram,
  Facebook,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  formatPriceShort,
  getDiscountPercent,
  getStarRating,
  getProductImage,
} from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product, VendorProfile, VendorReview } from '@/types';

// ============ VENDOR PRODUCT CARD ============

function VendorProductCard({ product }: { product: Product & { avgRating?: number; reviewCount?: number } }) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const viewProduct = useUIStore((s) => s.viewProduct);
  const user = useAuthStore((s) => s.user);
  const addItem = useCartStore((s) => s.addItem);
  const isInWishlist = useWishlistStore((s) => s.isInWishlist);
  const addWishlistItem = useWishlistStore((s) => s.addItem);
  const removeWishlistItem = useWishlistStore((s) => s.removeItem);

  const inWishlist = isInWishlist(product.id);
  const discount = getDiscountPercent(product.price, product.comparePrice || 0);
  const rating = product.avgRating || 0;
  const stars = getStarRating(rating);
  const imageSrc = getProductImage(product.mainImage, product.images, product.name.length);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (user) {
      await addItem(user.id, product, null, 1);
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

  return (
    <Card
      className="overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300 bg-white dark:bg-gray-900/80 cursor-pointer group"
      onClick={() => viewProduct(product.slug)}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        {!isImageLoaded && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />
        )}
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          className={`object-cover transition-transform duration-500 group-hover:scale-110 ${
            isImageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setIsImageLoaded(true)}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {discount > 0 && (
          <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold">
            -{discount}%
          </Badge>
        )}

        <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 rounded-full shadow-md bg-white/90 dark:bg-gray-800/90"
            onClick={handleWishlist}
          >
            <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
        </div>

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

      <div className="p-3 space-y-1.5">
        {product.category && (
          <p className="text-xs text-muted-foreground truncate">{product.category.name}</p>
        )}
        <h3 className="font-medium text-sm leading-tight line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>
        {rating > 0 && (
          <div className="flex items-center gap-1">
            <div className="flex">
              {Array.from({ length: stars.full }).map((_, i) => (
                <Star key={`f-${i}`} className="h-3 w-3 fill-amber-400 text-amber-400" />
              ))}
              {stars.half && <Star className="h-3 w-3 fill-amber-400/50 text-amber-400" />}
              {Array.from({ length: stars.empty }).map((_, i) => (
                <Star key={`e-${i}`} className="h-3 w-3 text-gray-300 dark:text-gray-600" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">({product.reviewCount || 0})</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="font-bold text-base text-amber-600 dark:text-amber-400">
            {formatPriceShort(product.price)}
          </span>
          {product.comparePrice && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPriceShort(product.comparePrice)}
            </span>
          )}
        </div>
        {product.stock <= 0 && (
          <p className="text-xs text-red-500 font-medium">Out of Stock</p>
        )}
      </div>
    </Card>
  );
}

// ============ STAR RATING DISPLAY ============

function StarRating({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const stars = getStarRating(rating);
  return (
    <div className="flex items-center">
      {Array.from({ length: stars.full }).map((_, i) => (
        <Star key={`f-${i}`} className={`${sizeClass} fill-amber-400 text-amber-400`} />
      ))}
      {stars.half && <Star className={`${sizeClass} fill-amber-400/50 text-amber-400`} />}
      {Array.from({ length: stars.empty }).map((_, i) => (
        <Star key={`e-${i}`} className={`${sizeClass} text-gray-300 dark:text-gray-600`} />
      ))}
    </div>
  );
}

// ============ MAIN VENDOR STORE PAGE ============

export function VendorStorePage() {
  const selectedVendorId = useUIStore((s) => s.selectedVendorId);
  const navigate = useUIStore((s) => s.navigate);
  const [vendor, setVendor] = useState<any>(null);
  const [products, setProducts] = useState<(Product & { avgRating?: number; reviewCount?: number })[]>([]);
  const [reviews, setReviews] = useState<VendorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('products');

  // Fetch vendor profile
  useEffect(() => {
    if (!selectedVendorId) return;
    setLoading(true);
    const fetchVendor = async () => {
      try {
        const res = await fetch(`/api/vendors/${selectedVendorId}`);
        const data = await res.json();
        if (data.success) {
          setVendor(data.data);
          // Set initial products and reviews from vendor response
          if (data.data.products) {
            setProducts(
              data.data.products.map((p: any) => ({
                ...p,
                avgRating: 0,
                reviewCount: 0,
              }))
            );
          }
          if (data.data.reviews) {
            setReviews(data.data.reviews);
          }
        } else {
          toast.error('Vendor not found');
        }
      } catch {
        toast.error('Failed to load vendor store');
      } finally {
        setLoading(false);
      }
    };
    fetchVendor();
  }, [selectedVendorId]);

  // Fetch full products with ratings
  useEffect(() => {
    if (!selectedVendorId) return;
    setProductsLoading(true);
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `/api/vendors/${selectedVendorId}/products?limit=50`
        );
        const data = await res.json();
        if (data.success) {
          setProducts(data.data);
        }
      } catch {
        // Products already loaded from vendor response
      } finally {
        setProductsLoading(false);
      }
    };
    fetchProducts();
  }, [selectedVendorId]);

  // Fetch reviews
  useEffect(() => {
    if (!selectedVendorId) return;
    const fetchReviews = async () => {
      try {
        const res = await fetch(
          `/api/vendors/${selectedVendorId}/reviews?limit=20`
        );
        const data = await res.json();
        if (data.success) {
          setReviews(data.data);
        }
      } catch {
        // Reviews already loaded from vendor response
      }
    };
    fetchReviews();
  }, [selectedVendorId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <Skeleton className="h-64 w-full rounded-xl mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Vendor Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The vendor store you&apos;re looking for doesn&apos;t exist.
          </p>
          <Button
            className="bg-amber-600 hover:bg-amber-700"
            onClick={() => navigate('home')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const bannerImage = vendor.banner && vendor.banner.startsWith('http')
    ? vendor.banner
    : 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=400&fit=crop';

  const logoImage = vendor.logo && vendor.logo.startsWith('http')
    ? vendor.logo
    : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Banner */}
      <div className="relative h-48 md:h-64 bg-gradient-to-r from-amber-500 to-emerald-600 overflow-hidden">
        <Image
          src={bannerImage}
          alt={`${vendor.storeName} banner`}
          fill
          className="object-cover opacity-60"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Back button */}
        <div className="absolute top-4 left-4">
          <Button
            variant="secondary"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
            onClick={() => navigate('home')}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
        </div>

        {/* Share button */}
        <div className="absolute top-4 right-4">
          <Button
            variant="secondary"
            size="icon"
            className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Link copied to clipboard');
            }}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Vendor Info Card */}
      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-10">
        <Card className="overflow-hidden border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Logo */}
              <div className="shrink-0">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-xl bg-white dark:bg-gray-800 border-4 border-white dark:border-gray-700 shadow-lg overflow-hidden">
                  {logoImage ? (
                    <Image
                      src={logoImage}
                      alt={vendor.storeName}
                      width={112}
                      height={112}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center">
                      <span className="text-3xl font-bold text-white">
                        {vendor.storeName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-bold">{vendor.storeName}</h1>
                      {vendor.verifiedAt && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    {vendor.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {vendor.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm">
                      <Heart className="h-4 w-4 mr-1" />
                      Follow
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Chat
                    </Button>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap items-center gap-4 mt-4">
                  <div className="flex items-center gap-1.5">
                    <StarRating rating={vendor.rating} size="sm" />
                    <span className="text-sm font-medium">{vendor.rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">
                      ({vendor.totalReviews} reviews)
                    </span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-sm text-muted-foreground">
                    {vendor.totalProducts} products
                  </span>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-sm text-muted-foreground">
                    {vendor.totalSales} sales
                  </span>
                  {vendor.address && (
                    <>
                      <Separator orientation="vertical" className="h-4" />
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {vendor.address}
                      </span>
                    </>
                  )}
                </div>

                {/* Social Links */}
                {(vendor.facebook || vendor.instagram || vendor.website) && (
                  <div className="flex items-center gap-3 mt-3">
                    {vendor.facebook && (
                      <a
                        href={vendor.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-blue-500 transition-colors"
                      >
                        <Facebook className="h-4 w-4" />
                      </a>
                    )}
                    {vendor.instagram && (
                      <a
                        href={vendor.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-pink-500 transition-colors"
                      >
                        <Instagram className="h-4 w-4" />
                      </a>
                    )}
                    {vendor.website && (
                      <a
                        href={vendor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-emerald-500 transition-colors flex items-center gap-1"
                      >
                        <Globe className="h-4 w-4" />
                        <span className="text-xs">Website</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs: Products & Reviews */}
        <div className="mt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full rounded-none border-b bg-transparent h-12 p-0">
              <TabsTrigger
                value="products"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none"
              >
                Products ({vendor.totalProducts || products.length})
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none"
              >
                Reviews ({vendor.totalReviews || reviews.length})
              </TabsTrigger>
              <TabsTrigger
                value="about"
                className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none"
              >
                About
              </TabsTrigger>
            </TabsList>

            {/* Products Tab */}
            <TabsContent value="products" className="mt-6">
              {productsLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="h-72 w-full rounded-lg" />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <h3 className="font-medium text-lg">No Products Yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    This vendor hasn&apos;t added any products yet
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {products.map((product) => (
                    <VendorProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="mt-6">
              {reviews.length === 0 ? (
                <div className="text-center py-16">
                  <Star className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <h3 className="font-medium text-lg">No Reviews Yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    This vendor hasn&apos;t received any reviews yet
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Rating Summary */}
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="text-center">
                          <p className="text-5xl font-bold text-amber-600">
                            {vendor.rating.toFixed(1)}
                          </p>
                          <StarRating rating={vendor.rating} size="lg" />
                          <p className="text-sm text-muted-foreground mt-1">
                            {vendor.totalReviews} reviews
                          </p>
                        </div>
                        <Separator orientation="vertical" className="hidden sm:block h-20" />
                        <div className="flex-1 w-full space-y-2">
                          {[5, 4, 3, 2, 1].map((star) => {
                            const count = reviews.filter(
                              (r) => Math.round(r.rating) === star
                            ).length;
                            const percent =
                              reviews.length > 0
                                ? (count / reviews.length) * 100
                                : 0;
                            return (
                              <div
                                key={star}
                                className="flex items-center gap-2"
                              >
                                <span className="text-sm w-8">
                                  {star} ★
                                </span>
                                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-amber-400 rounded-full"
                                    style={{ width: `${percent}%` }}
                                  />
                                </div>
                                <span className="text-xs text-muted-foreground w-8">
                                  {count}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Review List */}
                  {reviews.map((review) => (
                    <Card key={review.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center shrink-0">
                            <span className="text-sm font-bold text-white">
                              {(review as any).user?.name
                                ?.charAt(0)
                                .toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">
                                {(review as any).user?.name || 'Anonymous'}
                              </span>
                              <StarRating rating={review.rating} size="sm" />
                            </div>
                            {review.comment && (
                              <p className="text-sm text-muted-foreground mt-1.5 whitespace-pre-wrap">
                                {review.comment}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-2">
                              {new Date(review.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* About Tab */}
            <TabsContent value="about" className="mt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Store Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {vendor.description && (
                      <div>
                        <Label className="text-xs text-muted-foreground">About</Label>
                        <p className="text-sm mt-1 whitespace-pre-wrap">
                          {vendor.description}
                        </p>
                      </div>
                    )}
                    {vendor.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <Label className="text-xs text-muted-foreground">Address</Label>
                          <p className="text-sm mt-0.5">{vendor.address}</p>
                        </div>
                      </div>
                    )}
                    {vendor.phone && (
                      <div className="flex items-start gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div>
                          <Label className="text-xs text-muted-foreground">Phone</Label>
                          <p className="text-sm mt-0.5">{vendor.phone}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div>
                        <Label className="text-xs text-muted-foreground">Member Since</Label>
                        <p className="text-sm mt-0.5">
                          {new Date(vendor.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                          })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Products</span>
                      <span className="font-semibold">{vendor.totalProducts}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Sales</span>
                      <span className="font-semibold">{vendor.totalSales}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Rating</span>
                      <div className="flex items-center gap-1">
                        <StarRating rating={vendor.rating} size="sm" />
                        <span className="font-semibold">{vendor.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Reviews</span>
                      <span className="font-semibold">{vendor.totalReviews}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status</span>
                      <Badge
                        className={
                          vendor.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }
                      >
                        {vendor.verifiedAt ? 'Verified' : vendor.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

// Helper Label component for the About section
function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-medium ${className || ''}`}>{children}</p>;
}

export default VendorStorePage;
