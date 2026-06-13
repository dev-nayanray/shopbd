// ============ IN-MEMORY CACHING SYSTEM ============
// Production-ready TTL cache with pattern-based invalidation and stats

interface CacheEntry<T = unknown> {
  value: T;
  expiresAt: number;
  createdAt: number;
  accessCount: number;
  lastAccessedAt: number;
}

interface CacheStats {
  keys: number;
  hits: number;
  misses: number;
  hitRate: number;
  evictions: number;
  memoryUsage: string;
}

interface CacheOptions {
  /** Default TTL in milliseconds (default: 5 minutes) */
  defaultTtl?: number;
  /** Maximum number of entries (default: 1000) */
  maxEntries?: number;
  /** Cleanup interval in milliseconds (default: 60 seconds) */
  cleanupInterval?: number;
}

class CacheStore {
  private store: Map<string, CacheEntry> = new Map();
  private hits = 0;
  private misses = 0;
  private evictions = 0;
  private defaultTtl: number;
  private maxEntries: number;
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;

  constructor(options: CacheOptions = {}) {
    this.defaultTtl = options.defaultTtl ?? 5 * 60 * 1000; // 5 minutes
    this.maxEntries = options.maxEntries ?? 1000;

    const cleanupInterval = options.cleanupInterval ?? 60 * 1000; // 60 seconds
    this.cleanupTimer = setInterval(() => this.cleanup(), cleanupInterval);

    // Don't prevent process exit
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  /** Get a cached value by key */
  get<T = unknown>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses++;
      return undefined;
    }

    const now = Date.now();
    if (now > entry.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return undefined;
    }

    entry.accessCount++;
    entry.lastAccessedAt = now;
    this.hits++;
    return entry.value as T;
  }

  /** Set a cached value with optional TTL override */
  set<T = unknown>(key: string, value: T, ttlMs?: number): void {
    // Evict if at capacity
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      this.evictOne();
    }

    const now = Date.now();
    const ttl = ttlMs ?? this.defaultTtl;

    this.store.set(key, {
      value,
      expiresAt: now + ttl,
      createdAt: now,
      accessCount: 0,
      lastAccessedAt: now,
    });
  }

  /** Delete a specific key */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /** Check if a key exists and is not expired */
  has(key: string): boolean {
    const entry = this.store.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return false;
    }
    return true;
  }

  /** Get a cached value, or compute and cache it if missing */
  async getOrSet<T>(key: string, factory: () => Promise<T>, ttlMs?: number): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== undefined) return cached;

    const value = await factory();
    this.set(key, value, ttlMs);
    return value;
  }

  /** Invalidate keys matching a pattern (supports * wildcard) */
  invalidatePattern(pattern: string): number {
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    let deleted = 0;
    for (const key of this.store.keys()) {
      if (regex.test(key)) {
        this.store.delete(key);
        deleted++;
      }
    }
    return deleted;
  }

  /** Get all keys matching a pattern */
  keys(pattern?: string): string[] {
    if (!pattern) return Array.from(this.store.keys());
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    return Array.from(this.store.keys()).filter((k) => regex.test(k));
  }

  /** Flush all entries */
  flush(): void {
    this.store.clear();
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }

  /** Get cache statistics */
  getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      keys: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Math.round((this.hits / total) * 100) / 100 : 0,
      evictions: this.evictions,
      memoryUsage: this.estimateMemoryUsage(),
    };
  }

  /** Reset statistics counters without clearing cache */
  resetStats(): void {
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }

  /** Remove expired entries */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
        this.evictions++;
      }
    }
  }

  /** Evict the least recently accessed entry */
  private evictOne(): void {
    let oldest: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.store.entries()) {
      if (entry.lastAccessedAt < oldestTime) {
        oldestTime = entry.lastAccessedAt;
        oldest = key;
      }
    }

    if (oldest) {
      this.store.delete(oldest);
      this.evictions++;
    }
  }

  /** Rough memory usage estimate */
  private estimateMemoryUsage(): string {
    const bytes = this.store.size * 500; // Rough estimate: 500 bytes per entry
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /** Destroy the cache and cleanup timer */
  destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
    this.store.clear();
  }
}

// ============ PRE-CONFIGURED CACHES ============

/** Products cache - 5 min TTL, 500 max entries */
export const productsCache = new CacheStore({
  defaultTtl: 5 * 60 * 1000,
  maxEntries: 500,
  cleanupInterval: 2 * 60 * 1000,
});

/** Categories cache - 15 min TTL, 100 max entries */
export const categoriesCache = new CacheStore({
  defaultTtl: 15 * 60 * 1000,
  maxEntries: 100,
  cleanupInterval: 5 * 60 * 1000,
});

/** Settings cache - 30 min TTL, 50 max entries */
export const settingsCache = new CacheStore({
  defaultTtl: 30 * 60 * 1000,
  maxEntries: 50,
  cleanupInterval: 10 * 60 * 1000,
});

/** Brand cache - 15 min TTL, 100 max entries */
export const brandsCache = new CacheStore({
  defaultTtl: 15 * 60 * 1000,
  maxEntries: 100,
  cleanupInterval: 5 * 60 * 1000,
});

/** Blog cache - 10 min TTL, 200 max entries */
export const blogCache = new CacheStore({
  defaultTtl: 10 * 60 * 1000,
  maxEntries: 200,
  cleanupInterval: 5 * 60 * 1000,
});

/** API response cache - 1 min TTL, 300 max entries */
export const apiCache = new CacheStore({
  defaultTtl: 60 * 1000,
  maxEntries: 300,
  cleanupInterval: 30 * 1000,
});

/** SEO data cache - 60 min TTL, 200 max entries */
export const seoCache = new CacheStore({
  defaultTtl: 60 * 60 * 1000,
  maxEntries: 200,
  cleanupInterval: 15 * 60 * 1000,
});

// ============ CACHE KEY HELPERS ============

export const cacheKeys = {
  product: (slug: string) => `product:${slug}`,
  productsList: (params: string) => `products:list:${params}`,
  category: (slug: string) => `category:${slug}`,
  categoriesList: () => 'categories:list',
  brand: (slug: string) => `brand:${slug}`,
  brandsList: () => 'brands:list',
  blogPost: (slug: string) => `blog:post:${slug}`,
  blogPostsList: (params: string) => `blog:list:${params}`,
  settings: (group: string) => `settings:${group}`,
  flashDeals: () => 'flash-deals:active',
  vendor: (slug: string) => `vendor:${slug}`,
  search: (query: string) => `search:${query}`,
  seo: (path: string) => `seo:${path}`,
};

// ============ GENERAL PURPOSE CACHE EXPORT ============

/** Create a custom cache store with your own configuration */
export function createCache(options?: CacheOptions): CacheStore {
  return new CacheStore(options);
}

/** Default general-purpose cache */
export const cache = new CacheStore({
  defaultTtl: 5 * 60 * 1000,
  maxEntries: 500,
  cleanupInterval: 60 * 1000,
});
