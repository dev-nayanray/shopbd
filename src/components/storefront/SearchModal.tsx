'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  ArrowRight,
  Loader2,
  Clock,
  TrendingUp,
  Package,
  Tag,
  Star,
} from 'lucide-react';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { formatPriceShort, getDiscountPercent, CATEGORY_ICONS } from '@/lib/utils-ecommerce';
import { useUIStore } from '@/stores/ui-store';
import type { Category, Brand } from '@/types';

// ─── Types ───────────────────────────────────────────────────────────────────

interface SearchResultProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  mainImage: string | null;
  images: string[];
  avgRating: number;
  reviewCount: number;
  discountPrice: number | null;
  category?: { id: string; name: string; slug: string };
  brand?: { id: string; name: string; slug: string };
}

interface SearchResults {
  query: string;
  products: SearchResultProduct[];
  categories: Category[];
  brands: Brand[];
  totalResults: number;
}

// ─── Recent Searches Manager ─────────────────────────────────────────────────

function getRecentSearches(): string[] {
  try {
    const stored = localStorage.getItem('recent-searches');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(query: string) {
  try {
    const recent = getRecentSearches().filter((s) => s !== query);
    recent.unshift(query);
    const trimmed = recent.slice(0, 8);
    localStorage.setItem('recent-searches', JSON.stringify(trimmed));
  } catch {
    // localStorage not available
  }
}

function removeRecentSearch(query: string) {
  try {
    const recent = getRecentSearches().filter((s) => s !== query);
    localStorage.setItem('recent-searches', JSON.stringify(recent));
  } catch {
    // localStorage not available
  }
}

// ─── Star Rating Mini ────────────────────────────────────────────────────────

function MiniStarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={10}
          className={
            i < full
              ? 'fill-amber-400 text-amber-400'
              : 'text-gray-300 dark:text-gray-600'
          }
        />
      ))}
    </div>
  );
}

// ─── Search Modal Component ──────────────────────────────────────────────────

export default function SearchModal() {
  const { isSearchOpen, closeSearch, viewProduct, viewCategory, navigate, setSearchQuery } = useUIStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Load recent searches on mount
  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  // Auto-focus input when opened
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setRecentSearches(getRecentSearches());
    } else {
      setQuery('');
      setResults(null);
      setIsSearching(false);
    }
  }, [isSearchOpen]);

  // Debounced search
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults(null);
      return;
    }
    setIsSearching(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}&limit=8`);
      const data = await res.json();
      if (data.query === searchQuery.trim()) {
        setResults(data);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounce search input
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults(null);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    debounceRef.current = setTimeout(() => {
      performSearch(query);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, performSearch]);

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeSearch();
    }
    if (e.key === 'Enter' && query.trim()) {
      saveRecentSearch(query.trim());
      setSearchQuery(query.trim());
      closeSearch();
      navigate('shop');
    }
  };

  const handleProductClick = (slug: string) => {
    saveRecentSearch(query.trim());
    closeSearch();
    viewProduct(slug);
  };

  const handleCategoryClick = (slug: string) => {
    saveRecentSearch(query.trim());
    closeSearch();
    viewCategory(slug);
  };

  const handleRecentClick = (searchTerm: string) => {
    setQuery(searchTerm);
  };

  const handleClearRecent = (searchTerm: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeRecentSearch(searchTerm);
    setRecentSearches(getRecentSearches());
  };

  const handleViewAll = () => {
    if (query.trim()) {
      saveRecentSearch(query.trim());
      setSearchQuery(query.trim());
    }
    closeSearch();
    navigate('shop');
  };

  return (
    <Dialog open={isSearchOpen} onOpenChange={(open) => !open && closeSearch()}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 max-h-[85vh] overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b">
          <Search className="size-5 text-muted-foreground flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search products, categories, brands..."
            className="flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          {isSearching && <Loader2 className="size-4 animate-spin text-amber-500" />}
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="size-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground font-mono">
            ESC
          </kbd>
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto max-h-[70vh]">
          {!query.trim() ? (
            // Recent Searches
            <div className="p-4">
              {recentSearches.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold flex items-center gap-1.5">
                      <Clock className="size-3.5 text-muted-foreground" /> Recent Searches
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        onClick={() => handleRecentClick(term)}
                        className="group flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm hover:bg-amber-50 dark:hover:bg-amber-900/20 hover:border-amber-300 dark:hover:border-amber-700 transition-colors"
                      >
                        <span>{term}</span>
                        <button
                          onClick={(e) => handleClearRecent(term, e)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="size-3 text-muted-foreground hover:text-foreground" />
                        </button>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="size-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Start typing to search...</p>
                </div>
              )}
            </div>
          ) : results && !isSearching ? (
            <div className="p-4 space-y-4">
              {/* Categories */}
              {results.categories.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Categories
                  </h3>
                  <div className="space-y-1">
                    {results.categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => handleCategoryClick(cat.slug)}
                        className="flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors text-left"
                      >
                        <span className="text-lg">
                          {CATEGORY_ICONS[cat.slug] || '📦'}
                        </span>
                        <span className="font-medium">{cat.name}</span>
                        <ArrowRight className="size-3.5 ml-auto text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Brands */}
              {results.brands.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Brands
                  </h3>
                  <div className="space-y-1">
                    {results.brands.map((brand) => (
                      <button
                        key={brand.id}
                        onClick={() => {
                          closeSearch();
                          navigate('shop');
                        }}
                        className="flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors text-left"
                      >
                        <Tag className="size-4 text-amber-500" />
                        <span className="font-medium">{brand.name}</span>
                        <ArrowRight className="size-3.5 ml-auto text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {results.products.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Products
                  </h3>
                  <div className="space-y-1">
                    {results.products.map((product) => {
                      const mainImage = product.mainImage || product.images?.[0] || '/placeholder.png';
                      const discount = product.comparePrice
                        ? getDiscountPercent(product.price, product.comparePrice)
                        : 0;
                      const displayPrice = product.discountPrice || product.price;

                      return (
                        <button
                          key={product.id}
                          onClick={() => handleProductClick(product.slug)}
                          className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors text-left group"
                        >
                          <div className="size-12 flex-shrink-0 rounded-md overflow-hidden border bg-muted">
                            <img
                              src={mainImage}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <MiniStarRating rating={product.avgRating} />
                              <span className="text-[11px] text-muted-foreground">
                                ({product.reviewCount})
                              </span>
                            </div>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="font-semibold text-sm">
                                {formatPriceShort(displayPrice)}
                              </span>
                              {discount > 0 && product.comparePrice && (
                                <span className="text-[11px] text-muted-foreground line-through">
                                  {formatPriceShort(product.comparePrice)}
                                </span>
                              )}
                            </div>
                          </div>
                          {discount > 0 && (
                            <Badge className="bg-emerald-500 text-white text-[10px] flex-shrink-0">
                              -{discount}%
                            </Badge>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* No Results */}
              {results.totalResults === 0 && (
                <div className="text-center py-8">
                  <Package className="size-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No results found for &ldquo;{results.query}&rdquo;
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try checking your spelling or using different keywords
                  </p>
                </div>
              )}

              {/* View All Button */}
              {results.totalResults > 0 && (
                <>
                  <Separator />
                  <button
                    onClick={handleViewAll}
                    className="flex items-center justify-center gap-2 w-full rounded-lg py-2.5 text-sm font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                  >
                    View All Results
                    <ArrowRight className="size-4" />
                  </button>
                </>
              )}
            </div>
          ) : isSearching ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-amber-500" />
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
