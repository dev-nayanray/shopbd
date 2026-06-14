'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  Grid3X3,
  List,
  X,
  Star,
  Heart,
  ShoppingCart,
  ChevronRight,
  Eye,
  Loader2,
  Package,
} from 'lucide-react';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { formatPriceShort, getDiscountPercent, getStarRating } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Product, Category, Brand } from '@/types';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ProductListItem extends Omit<Product, 'reviews' | 'variations' | 'attributes' | 'flashDeal'> {
  avgRating: number;
  reviewCount: number;
  discountPrice: number | null;
  flashDeal: { id: string; discountPercent: number; endDate: string } | null;
}

interface Filters {
  categories: string[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
  minRating: number;
}

// ─── Star Rating Display ─────────────────────────────────────────────────────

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

// ─── Product Card ────────────────────────────────────────────────────────────

function ProductCard({
  product,
  viewMode,
}: {
  product: ProductListItem;
  viewMode: 'grid' | 'list';
}) {
  const { viewProduct, viewCategory } = useUIStore();
  const { addItem } = useCartStore();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();
  const { user } = useAuthStore();
  const inWishlist = isInWishlist(product.id);
  const discount = product.discountPrice
    ? product.flashDeal?.discountPercent || getDiscountPercent(product.price, product.comparePrice || 0)
    : product.comparePrice
      ? getDiscountPercent(product.price, product.comparePrice)
      : 0;

  const displayPrice = product.discountPrice || product.price;
  const mainImage = product.mainImage || product.images?.[0] || '/placeholder.png';

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="group flex gap-4 rounded-xl border border-border/50 bg-card p-4 transition-all hover:shadow-md hover:border-amber-200 dark:hover:border-amber-800"
      >
        <div
          className="relative h-32 w-32 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg bg-muted"
          onClick={() => viewProduct(product.slug)}
        >
          <img
            src={mainImage}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {discount > 0 && (
            <Badge className="absolute left-1 top-1 bg-emerald-500 text-white text-[10px] px-1.5 py-0">
              -{discount}%
            </Badge>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            {product.category && (
              <button
                onClick={() => viewCategory(product.category!.slug)}
                className="text-xs text-amber-600 dark:text-amber-400 hover:underline mb-1"
              >
                {product.category.name}
              </button>
            )}
            <h3
              className="font-semibold text-sm line-clamp-2 cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              onClick={() => viewProduct(product.slug)}
            >
              {product.name}
            </h3>
            {product.shortDesc && (
              <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{product.shortDesc}</p>
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-foreground">{formatPriceShort(displayPrice)}</span>
              {(product.comparePrice && product.comparePrice > product.price) && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPriceShort(product.comparePrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <StarRating rating={product.avgRating} size={12} />
                <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Button
              size="sm"
              className="bg-amber-500 hover:bg-amber-600 text-white"
              onClick={() => user && addItem(user.id, product as unknown as Product)}
            >
              <ShoppingCart className="size-3.5 mr-1" /> Add to Cart
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                user && (inWishlist ? removeFromWishlist(user.id, product.id) : addToWishlist(user.id, product.id))
              }
            >
              <Heart className={`size-3.5 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative flex flex-col rounded-xl border border-border/50 bg-card overflow-hidden transition-all hover:shadow-md hover:border-amber-200 dark:hover:border-amber-800"
    >
      <div
        className="relative aspect-square cursor-pointer overflow-hidden bg-muted"
        onClick={() => viewProduct(product.slug)}
      >
        <img
          src={mainImage}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {discount > 0 && (
          <Badge className="absolute left-2 top-2 bg-emerald-500 text-white text-[10px] px-1.5 py-0.5">
            -{discount}%
          </Badge>
        )}
        {product.isNewArrival && (
          <Badge className="absolute right-2 top-2 bg-amber-500 text-white text-[10px] px-1.5 py-0.5">
            New
          </Badge>
        )}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition-all group-hover:bg-black/20 group-hover:opacity-100">
          <Button
            size="icon"
            variant="secondary"
            className="size-9 rounded-full shadow-md"
            onClick={(e) => {
              e.stopPropagation();
              viewProduct(product.slug);
            }}
          >
            <Eye className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="size-9 rounded-full shadow-md"
            onClick={(e) => {
              e.stopPropagation();
              if (user) addItem(user.id, product as unknown as Product);
            }}
          >
            <ShoppingCart className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {product.category && (
          <button
            onClick={() => viewCategory(product.category!.slug)}
            className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline w-fit"
          >
            {product.category.name}
          </button>
        )}
        <h3
          className="font-medium text-sm line-clamp-2 cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition-colors leading-snug"
          onClick={() => viewProduct(product.slug)}
        >
          {product.name}
        </h3>
        <div className="flex items-center gap-1.5">
          <StarRating rating={product.avgRating} size={12} />
          <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
        </div>
        <div className="mt-auto flex items-baseline gap-1.5 pt-1">
          <span className="text-base font-bold text-foreground">{formatPriceShort(displayPrice)}</span>
          {(product.comparePrice && product.comparePrice > product.price) && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPriceShort(product.comparePrice)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 pt-1">
          <Button
            size="sm"
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white h-8 text-xs"
            onClick={() => user && addItem(user.id, product as unknown as Product)}
          >
            <ShoppingCart className="size-3.5 mr-1" /> Add
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="size-8"
            onClick={() =>
              user && (inWishlist ? removeFromWishlist(user.id, product.id) : addToWishlist(user.id, product.id))
            }
          >
            <Heart className={`size-3.5 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Product Card Skeleton ───────────────────────────────────────────────────

function ProductCardSkeleton({ viewMode }: { viewMode: 'grid' | 'list' }) {
  if (viewMode === 'list') {
    return (
      <div className="flex gap-4 rounded-xl border border-border/50 bg-card p-4">
        <Skeleton className="h-32 w-32 flex-shrink-0 rounded-lg" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-5 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col rounded-xl border border-border/50 bg-card overflow-hidden">
      <Skeleton className="aspect-square w-full" />
      <div className="flex flex-col gap-2 p-3">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-24" />
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </div>
  );
}

// ─── Filter Sidebar Content ──────────────────────────────────────────────────

function FilterContent({
  filters,
  setFilters,
  categories,
  brands,
  onClearAll,
}: {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  categories: Category[];
  brands: Brand[];
  onClearAll: () => void;
}) {
  const hasFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.minPrice > 0 ||
    filters.maxPrice < 200000 ||
    filters.minRating > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Clear All */}
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onClearAll} className="self-start text-amber-600 dark:text-amber-400">
          <X className="size-3.5 mr-1" /> Clear All Filters
        </Button>
      )}

      {/* Category Filter */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Categories</h4>
        <ScrollArea className="max-h-48">
          <div className="flex flex-col gap-2 pr-3">
            {categories.map((cat) => (
              <label
                key={cat.id}
                className="flex items-center gap-2 cursor-pointer text-sm hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                <Checkbox
                  checked={filters.categories.includes(cat.slug)}
                  onCheckedChange={(checked) => {
                    setFilters((prev) => ({
                      ...prev,
                      categories: checked
                        ? [...prev.categories, cat.slug]
                        : prev.categories.filter((s) => s !== cat.slug),
                    }));
                  }}
                />
                <span className="flex-1">{cat.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(cat as Category & { productCount?: number }).productCount ?? ''}
                </span>
              </label>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      {/* Brand Filter */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Brands</h4>
        <ScrollArea className="max-h-48">
          <div className="flex flex-col gap-2 pr-3">
            {brands.map((brand) => (
              <label
                key={brand.id}
                className="flex items-center gap-2 cursor-pointer text-sm hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                <Checkbox
                  checked={filters.brands.includes(brand.slug)}
                  onCheckedChange={(checked) => {
                    setFilters((prev) => ({
                      ...prev,
                      brands: checked
                        ? [...prev.brands, brand.slug]
                        : prev.brands.filter((s) => s !== brand.slug),
                    }));
                  }}
                />
                <span className="flex-1">{brand.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(brand as Brand & { productCount?: number }).productCount ?? ''}
                </span>
              </label>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Price Range</h4>
        <div className="px-1">
          <Slider
            value={[filters.minPrice, filters.maxPrice]}
            min={0}
            max={200000}
            step={1000}
            onValueChange={([min, max]) =>
              setFilters((prev) => ({ ...prev, minPrice: min, maxPrice: max }))
            }
            className="mb-3"
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatPriceShort(filters.minPrice)}</span>
            <span>{formatPriceShort(filters.maxPrice)}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Rating Filter */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Minimum Rating</h4>
        <div className="flex flex-col gap-1.5">
          {[4, 3, 2, 1].map((rating) => (
            <button
              key={rating}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  minRating: prev.minRating === rating ? 0 : rating,
                }))
              }
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                filters.minRating === rating
                  ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300'
                  : 'hover:bg-muted'
              }`}
            >
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={13}
                    className={i < rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-gray-600'}
                  />
                ))}
              </div>
              <span className="text-muted-foreground">& Up</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Shop Page Component ────────────────────────────────────────────────

export default function ShopPage() {
  const { selectedCategorySlug } = useUIStore();

  // Data
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // UI State
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [filters, setFilters] = useState<Filters>({
    categories: selectedCategorySlug ? [selectedCategorySlug] : [],
    brands: [],
    minPrice: 0,
    maxPrice: 200000,
    minRating: 0,
  });

  const limit = 12;

  // Fetch categories and brands on mount
  useEffect(() => {
    async function fetchMeta() {
      try {
        const [catRes, brandRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/brands'),
        ]);
        const catData = await catRes.json();
        const brandData = await brandRes.json();
        if (catData.categories) setCategories(catData.categories);
        if (brandData.brands) setBrands(brandData.brands);
      } catch (err) {
        console.error('Failed to load filter data:', err);
      }
    }
    fetchMeta();
  }, []);

  // Update category from store
  useEffect(() => {
    if (selectedCategorySlug) {
      setFilters((prev) => ({
        ...prev,
        categories: [selectedCategorySlug],
      }));
      setPage(1);
    }
  }, [selectedCategorySlug]);

  // Build query and fetch products
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(limit));
      params.set('sort', sort);

      if (filters.categories.length === 1) {
        params.set('category', filters.categories[0]);
      }
      if (filters.brands.length === 1) {
        params.set('brand', filters.brands[0]);
      }
      if (filters.minPrice > 0) params.set('minPrice', String(filters.minPrice));
      if (filters.maxPrice < 200000) params.set('maxPrice', String(filters.maxPrice));

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();

      if (data.products) {
        // Client-side filter for multiple categories/brands and rating
        let filtered = data.products as ProductListItem[];

        if (filters.categories.length > 1) {
          filtered = filtered.filter(
            (p) => p.category && filters.categories.includes(p.category.slug)
          );
        }
        if (filters.brands.length > 1) {
          filtered = filtered.filter(
            (p) => p.brand && filters.brands.includes(p.brand.slug)
          );
        }
        if (filters.minRating > 0) {
          filtered = filtered.filter((p) => p.avgRating >= filters.minRating);
        }

        setProducts(filtered);
        setTotalProducts(data.pagination?.total ?? filtered.length);
        setTotalPages(data.pagination?.totalPages ?? 1);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, sort, filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const clearAllFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: 200000,
      minRating: 0,
    });
    setPage(1);
  };

  // Page numbers for pagination
  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);
    start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [page, totalPages]);

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalProducts);

  const activeFilterCount =
    filters.categories.length +
    filters.brands.length +
    (filters.minPrice > 0 ? 1 : 0) +
    (filters.maxPrice < 200000 ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {filters.categories.length === 1
                  ? categories.find((c) => c.slug === filters.categories[0])?.name || 'Shop'
                  : 'All Products'}
              </h1>
              {!isLoading && (
                <p className="text-sm text-muted-foreground mt-0.5">
                  Showing {startItem}-{endItem} of {totalProducts} products
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile Filter Button */}
              <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontal className="size-4 mr-1.5" />
                    Filters
                    {activeFilterCount > 0 && (
                      <Badge className="ml-1.5 bg-amber-500 text-white text-[10px] size-5 p-0 flex items-center justify-center">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-6">
                    <FilterContent
                      filters={filters}
                      setFilters={setFilters}
                      categories={categories}
                      brands={brands}
                      onClearAll={clearAllFilters}
                    />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Sort */}
              <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
                <SelectTrigger className="w-[150px] h-9 text-xs">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: Low-High</SelectItem>
                  <SelectItem value="price_desc">Price: High-Low</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                </SelectContent>
              </Select>

              {/* View Toggle */}
              <div className="hidden sm:flex items-center border rounded-md">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="size-9 rounded-r-none"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="size-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="size-9 rounded-l-none"
                  onClick={() => setViewMode('list')}
                >
                  <List className="size-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 rounded-xl border bg-card p-5">
              <h3 className="font-semibold text-base mb-4 flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-amber-500" /> Filters
                {activeFilterCount > 0 && (
                  <Badge className="bg-amber-500 text-white text-[10px]">
                    {activeFilterCount}
                  </Badge>
                )}
              </h3>
              <FilterContent
                filters={filters}
                setFilters={setFilters}
                categories={categories}
                brands={brands}
                onClearAll={clearAllFilters}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Active Filters */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {filters.categories.map((slug) => {
                  const cat = categories.find((c) => c.slug === slug);
                  return cat ? (
                    <Badge
                      key={slug}
                      variant="secondary"
                      className="gap-1 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          categories: prev.categories.filter((s) => s !== slug),
                        }))
                      }
                    >
                      {cat.name} <X className="size-3" />
                    </Badge>
                  ) : null;
                })}
                {filters.brands.map((slug) => {
                  const brand = brands.find((b) => b.slug === slug);
                  return brand ? (
                    <Badge
                      key={slug}
                      variant="secondary"
                      className="gap-1 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          brands: prev.brands.filter((s) => s !== slug),
                        }))
                      }
                    >
                      {brand.name} <X className="size-3" />
                    </Badge>
                  ) : null;
                })}
                {filters.minRating > 0 && (
                  <Badge
                    variant="secondary"
                    className="gap-1 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30"
                    onClick={() => setFilters((prev) => ({ ...prev, minRating: 0 }))}
                  >
                    {filters.minRating}+ Stars <X className="size-3" />
                  </Badge>
                )}
                {(filters.minPrice > 0 || filters.maxPrice < 200000) && (
                  <Badge
                    variant="secondary"
                    className="gap-1 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/30"
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, minPrice: 0, maxPrice: 200000 }))
                    }
                  >
                    {formatPriceShort(filters.minPrice)} - {formatPriceShort(filters.maxPrice)}{' '}
                    <X className="size-3" />
                  </Badge>
                )}
              </div>
            )}

            {/* Products Grid/List */}
            {isLoading ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4'
                    : 'flex flex-col gap-4'
                }
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} viewMode={viewMode} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${viewMode}-${sort}-${page}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4'
                      : 'flex flex-col gap-4'
                  }
                >
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} viewMode={viewMode} />
                  ))}
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Package className="size-16 text-muted-foreground/40 mb-4" />
                <h3 className="font-semibold text-lg mb-2">No products found</h3>
                <p className="text-muted-foreground text-sm max-w-sm">
                  Try adjusting your filters or search criteria to find what you are looking for.
                </p>
                <Button
                  variant="outline"
                  className="mt-4 border-amber-300 dark:border-amber-700"
                  onClick={clearAllFilters}
                >
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && !isLoading && (
              <div className="mt-8">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className={page <= 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    {pageNumbers.map((p) => (
                      <PaginationItem key={p}>
                        <PaginationLink
                          isActive={p === page}
                          onClick={() => setPage(p)}
                          className="cursor-pointer"
                        >
                          {p}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className={
                          page >= totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
