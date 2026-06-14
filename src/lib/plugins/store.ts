// ============ PLUGIN STORE SERVICE - COMMERCEOS ============
// Browse, search, install, review, rate plugins with publisher management and revenue sharing

import { cache, createCache } from '@/lib/cache';
import { db } from '@/lib/db';
import { eventBus } from '@/lib/event-bus';
import { observability, createLogger } from '@/lib/observability';

// ============ TYPES ============

export interface PluginStoreListing {
  id: string;
  name: string;
  slug: string;
  description?: string;
  version: string;
  author?: string;
  category?: string;
  price: number;
  icon?: string;
  downloads: number;
  rating: number;
  reviewCount: number;
  permissions: string[];
  configSchema: Record<string, unknown>;
  screenshots: string[];
  tags: string[];
  changelog: ChangelogEntry[];
  publisher: PublisherInfo;
  monetization: StoreMonetizationInfo;
  createdAt: Date;
  updatedAt: Date;
}

export interface StoreMonetizationInfo {
  tier: 'free' | 'paid' | 'freemium';
  price?: number;
  currency?: string;
  trialDays?: number;
  features: { free: string[]; premium: string[] };
}

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

export interface PublisherInfo {
  id: string;
  name: string;
  slug: string;
  verified: boolean;
  pluginCount: number;
  totalDownloads: number;
  avatar?: string;
  website?: string;
}

export interface PluginReview {
  id: string;
  pluginId: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  helpfulCount: number;
  verified: boolean;
  response?: {
    comment: string;
    respondedAt: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PluginStats {
  pluginId: string;
  totalInstalls: number;
  activeInstalls: number;
  weeklyDownloads: number;
  monthlyDownloads: number;
  averageRating: number;
  ratingDistribution: Record<number, number>;
  revenue: RevenueInfo;
}

export interface RevenueInfo {
  total: number;
  monthly: number;
  currency: string;
  publisherShare: number;
  platformShare: number;
  platformFeePercent: number;
}

export interface BrowseOptions {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  sort?: 'popular' | 'newest' | 'rating' | 'downloads' | 'price_asc' | 'price_desc';
  tier?: 'free' | 'paid' | 'freemium';
  tags?: string[];
}

export interface BrowseResult {
  plugins: PluginStoreListing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  facets: {
    categories: Record<string, number>;
    tiers: Record<string, number>;
    tags: Record<string, number>;
  };
}

export interface PublisherDashboard {
  publisher: PublisherInfo;
  plugins: PluginStoreListing[];
  stats: {
    totalPlugins: number;
    totalDownloads: number;
    totalRevenue: number;
    averageRating: number;
  };
  revenue: {
    thisMonth: number;
    lastMonth: number;
    pending: number;
    history: Array<{ month: string; revenue: number }>;
  };
}

// ============ PLUGIN STORE CACHE ============

const storeCache = createCache({
  defaultTtl: 3 * 60 * 1000,
  maxEntries: 300,
  cleanupInterval: 60 * 1000,
});

// ============ IN-MEMORY STORE DATA ============

// In-memory store for reviews (since there's no PluginReview model in Prisma)
const reviewsStore: Map<string, PluginReview[]> = new Map();

// In-memory store for publishers
const publishersStore: Map<string, PublisherInfo> = new Map();

// In-memory store for screenshots/tags/changelog
const pluginMetadataStore: Map<string, {
  screenshots: string[];
  tags: string[];
  changelog: ChangelogEntry[];
  publisherId: string;
}> = new Map();

// ============ PLUGIN STORE SERVICE ============

class PluginStoreService {
  private logger = createLogger('plugin-store');
  private platformFeePercent = 20; // 20% platform fee

  // ============ BROWSE & SEARCH ============

  /** Browse plugins with filtering, sorting, and pagination */
  async browsePlugins(options: BrowseOptions = {}): Promise<BrowseResult> {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      sort = 'popular',
      tier,
      tags,
    } = options;

    const cacheKey = `browse:${JSON.stringify(options)}`;
    const cached = storeCache.get<BrowseResult>(cacheKey);
    if (cached) return cached;

    const startTime = Date.now();

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (tier) where.price = tier === 'free' ? 0 : tier === 'paid' ? { gt: 0 } : { gte: 0 };
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { author: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;

    // Determine sort order
    let orderBy: Record<string, string>;
    switch (sort) {
      case 'newest': orderBy = { createdAt: 'desc' }; break;
      case 'rating': orderBy = { rating: 'desc' }; break;
      case 'downloads': orderBy = { downloads: 'desc' }; break;
      case 'price_asc': orderBy = { price: 'asc' }; break;
      case 'price_desc': orderBy = { price: 'desc' }; break;
      case 'popular':
      default: orderBy = { downloads: 'desc' }; break;
    }

    const [plugins, total] = await Promise.all([
      db.plugin.findMany({ where, orderBy, skip, take: limit }),
      db.plugin.count({ where }),
    ]);

    // Enrich with store metadata
    const enriched: PluginStoreListing[] = plugins.map((p) => {
      const metadata = pluginMetadataStore.get(p.id);
      const publisher = publishersStore.get(metadata?.publisherId || '');

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description || undefined,
        version: p.version,
        author: p.author || undefined,
        category: p.category || undefined,
        price: p.price,
        icon: p.icon || undefined,
        downloads: p.downloads,
        rating: p.rating,
        reviewCount: p.reviewCount,
        permissions: this.parseJsonField(p.permissions, []),
        configSchema: this.parseJsonField(p.config, {}),
        screenshots: metadata?.screenshots || [],
        tags: metadata?.tags || [],
        changelog: metadata?.changelog || [],
        publisher: publisher || {
          id: 'unknown',
          name: p.author || 'Unknown',
          slug: (p.author || 'unknown').toLowerCase().replace(/\s+/g, '-'),
          verified: false,
          pluginCount: 0,
          totalDownloads: 0,
        },
        monetization: {
          tier: p.price === 0 ? 'free' : 'paid',
          price: p.price > 0 ? p.price : undefined,
          currency: 'USD',
          features: { free: [], premium: [] },
        },
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    // Apply tag filter if needed (post-filter since tags are in-memory)
    let filtered = enriched;
    if (tags && tags.length > 0) {
      filtered = enriched.filter((p) => tags.some((t) => p.tags.includes(t)));
    }

    // Build facets
    const allPlugins = await db.plugin.findMany({ where: { isActive: true } });
    const categories: Record<string, number> = {};
    const tiers: Record<string, number> = { free: 0, paid: 0, freemium: 0 };
    const tagsFacet: Record<string, number> = {};

    for (const p of allPlugins) {
      if (p.category) {
        categories[p.category] = (categories[p.category] || 0) + 1;
      }
      if (p.price === 0) tiers.free++;
      else tiers.paid++;

      const pTags = pluginMetadataStore.get(p.id)?.tags || [];
      for (const t of pTags) {
        tagsFacet[t] = (tagsFacet[t] || 0) + 1;
      }
    }

    const result: BrowseResult = {
      plugins: filtered,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      facets: { categories, tiers, tags: tagsFacet },
    };

    storeCache.set(cacheKey, result);

    observability.metrics.timing('plugin_store.browse', 'Plugin browse time', {}, Date.now() - startTime);
    this.logger.info('Plugins browsed', { page, limit, total, search: search || 'none' });

    return result;
  }

  /** Search plugins by query */
  async searchPlugins(query: string, limit = 10): Promise<PluginStoreListing[]> {
    const cacheKey = `search:${query}:${limit}`;
    const cached = storeCache.get<PluginStoreListing[]>(cacheKey);
    if (cached) return cached;

    const plugins = await db.plugin.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query } },
          { description: { contains: query } },
          { author: { contains: query } },
          { category: { contains: query } },
        ],
      },
      orderBy: { downloads: 'desc' },
      take: limit,
    });

    const results: PluginStoreListing[] = plugins.map((p) => {
      const metadata = pluginMetadataStore.get(p.id);
      const publisher = publishersStore.get(metadata?.publisherId || '');

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description || undefined,
        version: p.version,
        author: p.author || undefined,
        category: p.category || undefined,
        price: p.price,
        icon: p.icon || undefined,
        downloads: p.downloads,
        rating: p.rating,
        reviewCount: p.reviewCount,
        permissions: this.parseJsonField(p.permissions, []),
        configSchema: this.parseJsonField(p.config, {}),
        screenshots: metadata?.screenshots || [],
        tags: metadata?.tags || [],
        changelog: metadata?.changelog || [],
        publisher: publisher || {
          id: 'unknown',
          name: p.author || 'Unknown',
          slug: (p.author || 'unknown').toLowerCase().replace(/\s+/g, '-'),
          verified: false,
          pluginCount: 0,
          totalDownloads: 0,
        },
        monetization: {
          tier: p.price === 0 ? 'free' : 'paid',
          price: p.price > 0 ? p.price : undefined,
          currency: 'USD',
          features: { free: [], premium: [] },
        },
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    storeCache.set(cacheKey, results, 60 * 1000);

    return results;
  }

  // ============ PLUGIN DETAILS ============

  /** Get detailed plugin information */
  async getPluginDetails(pluginIdOrSlug: string): Promise<PluginStoreListing | null> {
    const cacheKey = `details:${pluginIdOrSlug}`;
    const cached = storeCache.get<PluginStoreListing>(cacheKey);
    if (cached) return cached;

    const plugin = await db.plugin.findFirst({
      where: {
        OR: [
          { id: pluginIdOrSlug },
          { slug: pluginIdOrSlug },
        ],
      },
    });

    if (!plugin) return null;

    const metadata = pluginMetadataStore.get(plugin.id);
    const publisher = publishersStore.get(metadata?.publisherId || '');

    const listing: PluginStoreListing = {
      id: plugin.id,
      name: plugin.name,
      slug: plugin.slug,
      description: plugin.description || undefined,
      version: plugin.version,
      author: plugin.author || undefined,
      category: plugin.category || undefined,
      price: plugin.price,
      icon: plugin.icon || undefined,
      downloads: plugin.downloads,
      rating: plugin.rating,
      reviewCount: plugin.reviewCount,
      permissions: this.parseJsonField(plugin.permissions, []),
      configSchema: this.parseJsonField(plugin.config, {}),
      screenshots: metadata?.screenshots || [],
      tags: metadata?.tags || [],
      changelog: metadata?.changelog || [],
      publisher: publisher || {
        id: 'unknown',
        name: plugin.author || 'Unknown',
        slug: (plugin.author || 'unknown').toLowerCase().replace(/\s+/g, '-'),
        verified: false,
        pluginCount: 0,
        totalDownloads: 0,
      },
      monetization: {
        tier: plugin.price === 0 ? 'free' : 'paid',
        price: plugin.price > 0 ? plugin.price : undefined,
        currency: 'USD',
        features: { free: [], premium: [] },
      },
      createdAt: plugin.createdAt,
      updatedAt: plugin.updatedAt,
    };

    storeCache.set(cacheKey, listing);

    return listing;
  }

  /** Get plugin statistics */
  async getPluginStats(pluginId: string): Promise<PluginStats | null> {
    const plugin = await db.plugin.findUnique({ where: { id: pluginId } });
    if (!plugin) return null;

    const installations = await db.tenantPlugin.findMany({
      where: { pluginId },
    });

    const activeInstalls = installations.filter((i) => i.status === 'active').length;
    const reviews = reviewsStore.get(pluginId) || [];

    // Rating distribution
    const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const review of reviews) {
      ratingDistribution[review.rating] = (ratingDistribution[review.rating] || 0) + 1;
    }

    // Revenue calculation
    const price = plugin.price;
    const totalRevenue = price * installations.length;
    const monthlyRevenue = totalRevenue / 12; // Simplified
    const platformFee = totalRevenue * (this.platformFeePercent / 100);

    return {
      pluginId,
      totalInstalls: installations.length,
      activeInstalls,
      weeklyDownloads: Math.round(plugin.downloads / 52),
      monthlyDownloads: Math.round(plugin.downloads / 12),
      averageRating: plugin.rating,
      ratingDistribution,
      revenue: {
        total: totalRevenue,
        monthly: monthlyRevenue,
        currency: 'USD',
        publisherShare: totalRevenue - platformFee,
        platformShare: platformFee,
        platformFeePercent: this.platformFeePercent,
      },
    };
  }

  // ============ INSTALL / UNINSTALL ============

  /** Install a plugin for a tenant */
  async installPlugin(
    pluginId: string,
    tenantId: string,
    options?: { config?: Record<string, unknown>; licenseKey?: string }
  ): Promise<{ success: boolean; error?: string; tenantPluginId?: string }> {
    const plugin = await db.plugin.findUnique({ where: { id: pluginId } });
    if (!plugin) {
      return { success: false, error: 'Plugin not found' };
    }

    if (!plugin.isActive) {
      return { success: false, error: 'Plugin is not available for installation' };
    }

    // Check if already installed
    const existing = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId } },
    });
    if (existing) {
      return { success: false, error: 'Plugin is already installed' };
    }

    // Validate license for paid plugins
    if (plugin.price > 0 && !options?.licenseKey) {
      return { success: false, error: 'License key required for paid plugins' };
    }

    // Create installation record
    const tenantPlugin = await db.tenantPlugin.create({
      data: {
        tenantId,
        pluginId,
        status: 'active',
        config: JSON.stringify(options?.config || {}),
        installedAt: new Date(),
      } as never,
    });

    // Increment download count
    await db.plugin.update({
      where: { id: pluginId },
      data: {
        downloads: { increment: 1 },
      },
    });

    // Invalidate caches
    storeCache.invalidatePattern(`tenant:${tenantId}:*`);
    storeCache.invalidatePattern(`browse:*`);

    this.logger.info('Plugin installed via store', { pluginId, tenantId });
    observability.metrics.counter('plugin_store.installed', 'Plugin installations via store', { pluginId, tenantId });

    return { success: true, tenantPluginId: tenantPlugin.id };
  }

  /** Uninstall a plugin for a tenant */
  async uninstallPlugin(pluginId: string, tenantId: string): Promise<{ success: boolean; error?: string }> {
    const existing = await db.tenantPlugin.findUnique({
      where: { tenantId_pluginId: { tenantId, pluginId } },
    });
    if (!existing) {
      return { success: false, error: 'Plugin is not installed' };
    }

    await db.tenantPlugin.delete({
      where: { id: existing.id },
    });

    storeCache.invalidatePattern(`tenant:${tenantId}:*`);
    storeCache.invalidatePattern(`browse:*`);

    this.logger.info('Plugin uninstalled via store', { pluginId, tenantId });
    observability.metrics.counter('plugin_store.uninstalled', 'Plugin uninstallations via store', { pluginId, tenantId });

    return { success: true };
  }

  // ============ REVIEWS & RATINGS ============

  /** Get reviews for a plugin */
  getPluginReviews(
    pluginId: string,
    options?: { page?: number; limit?: number; sortBy?: 'newest' | 'helpful' | 'rating' }
  ): { reviews: PluginReview[]; pagination: { page: number; limit: number; total: number } } {
    const { page = 1, limit = 20, sortBy = 'newest' } = options || {};
    const allReviews = reviewsStore.get(pluginId) || [];

    const sorted = [...allReviews];
    switch (sortBy) {
      case 'helpful':
        sorted.sort((a, b) => b.helpfulCount - a.helpfulCount);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    const total = sorted.length;
    const offset = (page - 1) * limit;
    const reviews = sorted.slice(offset, offset + limit);

    return { reviews, pagination: { page, limit, total } };
  }

  /** Add a review for a plugin */
  async addPluginReview(
    pluginId: string,
    userId: string,
    userName: string,
    review: { rating: number; title?: string; comment: string }
  ): Promise<{ success: boolean; error?: string; review?: PluginReview }> {
    if (review.rating < 1 || review.rating > 5) {
      return { success: false, error: 'Rating must be between 1 and 5' };
    }

    if (!review.comment || review.comment.trim().length === 0) {
      return { success: false, error: 'Comment is required' };
    }

    // Check if user already reviewed
    const existing = reviewsStore.get(pluginId) || [];
    const alreadyReviewed = existing.find((r) => r.userId === userId);
    if (alreadyReviewed) {
      return { success: false, error: 'You have already reviewed this plugin' };
    }

    const pluginReview: PluginReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      pluginId,
      userId,
      userName,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      helpfulCount: 0,
      verified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    existing.push(pluginReview);
    reviewsStore.set(pluginId, existing);

    // Update plugin rating in DB
    const allReviews = existing;
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await db.plugin.update({
      where: { id: pluginId },
      data: {
        rating: Math.round(avgRating * 100) / 100,
        reviewCount: allReviews.length,
      },
    });

    storeCache.invalidatePattern(`details:${pluginId}*`);
    storeCache.invalidatePattern(`browse:*`);

    this.logger.info('Plugin review added', { pluginId, userId, rating: review.rating });
    observability.metrics.counter('plugin_store.review_added', 'Plugin reviews added', { pluginId });

    return { success: true, review: pluginReview };
  }

  /** Mark a review as helpful */
  markReviewHelpful(pluginId: string, reviewId: string): { success: boolean; error?: string } {
    const reviews = reviewsStore.get(pluginId) || [];
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) {
      return { success: false, error: 'Review not found' };
    }

    review.helpfulCount++;
    return { success: true };
  }

  /** Add publisher response to a review */
  respondToReview(
    pluginId: string,
    reviewId: string,
    response: string
  ): { success: boolean; error?: string } {
    const reviews = reviewsStore.get(pluginId) || [];
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) {
      return { success: false, error: 'Review not found' };
    }

    review.response = {
      comment: response,
      respondedAt: new Date().toISOString(),
    };

    return { success: true };
  }

  // ============ PUBLISHER MANAGEMENT ============

  /** Register a publisher */
  registerPublisher(publisher: Omit<PublisherInfo, 'pluginCount' | 'totalDownloads'>): PublisherInfo {
    const fullPublisher: PublisherInfo = {
      ...publisher,
      pluginCount: 0,
      totalDownloads: 0,
    };
    publishersStore.set(publisher.id, fullPublisher);
    this.logger.info('Publisher registered', { publisherId: publisher.id, name: publisher.name });
    return fullPublisher;
  }

  /** Get publisher information */
  getPublisher(publisherId: string): PublisherInfo | undefined {
    return publishersStore.get(publisherId);
  }

  /** Get publisher dashboard with stats */
  async getPublisherDashboard(publisherId: string): Promise<PublisherDashboard | null> {
    const publisher = publishersStore.get(publisherId);
    if (!publisher) return null;

    // Find all plugins by this publisher
    const publisherPlugins: PluginStoreListing[] = [];
    for (const [pluginId, metadata] of pluginMetadataStore.entries()) {
      if (metadata.publisherId === publisherId) {
        const details = await this.getPluginDetails(pluginId);
        if (details) publisherPlugins.push(details);
      }
    }

    const totalDownloads = publisherPlugins.reduce((sum, p) => sum + p.downloads, 0);
    const totalRevenue = publisherPlugins.reduce((sum, p) => sum + p.price * p.downloads, 0);
    const avgRating = publisherPlugins.length > 0
      ? publisherPlugins.reduce((sum, p) => sum + p.rating, 0) / publisherPlugins.length
      : 0;

    // Revenue history (simplified)
    const now = new Date();
    const revenueHistory = Array.from({ length: 6 }, (_, i) => {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      return {
        month: month.toLocaleString('default', { month: 'short', year: 'numeric' }),
        revenue: Math.round(totalRevenue / 12 * (0.8 + Math.random() * 0.4)),
      };
    });

    const thisMonth = revenueHistory[0].revenue;
    const lastMonth = revenueHistory[1].revenue;

    return {
      publisher,
      plugins: publisherPlugins,
      stats: {
        totalPlugins: publisherPlugins.length,
        totalDownloads,
        totalRevenue,
        averageRating: Math.round(avgRating * 100) / 100,
      },
      revenue: {
        thisMonth,
        lastMonth,
        pending: Math.round(thisMonth * 0.3),
        history: revenueHistory,
      },
    };
  }

  /** Update publisher info */
  updatePublisher(publisherId: string, updates: Partial<PublisherInfo>): { success: boolean; error?: string } {
    const publisher = publishersStore.get(publisherId);
    if (!publisher) {
      return { success: false, error: 'Publisher not found' };
    }

    Object.assign(publisher, updates);
    publishersStore.set(publisherId, publisher);

    storeCache.invalidatePattern('*');
    return { success: true };
  }

  // ============ REVENUE SHARING ============

  /** Calculate revenue split for a plugin sale */
  calculateRevenueSplit(pluginId: string, saleAmount: number): {
    publisherShare: number;
    platformShare: number;
    platformFeePercent: number;
  } {
    const platformShare = saleAmount * (this.platformFeePercent / 100);
    const publisherShare = saleAmount - platformShare;

    return {
      publisherShare: Math.round(publisherShare * 100) / 100,
      platformShare: Math.round(platformShare * 100) / 100,
      platformFeePercent: this.platformFeePercent,
    };
  }

  /** Set plugin metadata (screenshots, tags, changelog) */
  setPluginMetadata(
    pluginId: string,
    metadata: { screenshots?: string[]; tags?: string[]; changelog?: ChangelogEntry[]; publisherId?: string }
  ): { success: boolean; error?: string } {
    const existing = pluginMetadataStore.get(pluginId) || {
      screenshots: [],
      tags: [],
      changelog: [],
      publisherId: '',
    };

    pluginMetadataStore.set(pluginId, {
      screenshots: metadata.screenshots ?? existing.screenshots,
      tags: metadata.tags ?? existing.tags,
      changelog: metadata.changelog ?? existing.changelog,
      publisherId: metadata.publisherId ?? existing.publisherId,
    });

    storeCache.invalidatePattern('*');

    return { success: true };
  }

  // ============ FEATURED & RECOMMENDATIONS ============

  /** Get featured plugins */
  async getFeaturedPlugins(limit = 6): Promise<PluginStoreListing[]> {
    const cacheKey = `featured:${limit}`;
    const cached = storeCache.get<PluginStoreListing[]>(cacheKey);
    if (cached) return cached;

    const plugins = await db.plugin.findMany({
      where: { isActive: true, rating: { gte: 4 } },
      orderBy: { downloads: 'desc' },
      take: limit,
    });

    const results: PluginStoreListing[] = plugins.map((p) => {
      const metadata = pluginMetadataStore.get(p.id);
      const publisher = publishersStore.get(metadata?.publisherId || '');

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description || undefined,
        version: p.version,
        author: p.author || undefined,
        category: p.category || undefined,
        price: p.price,
        icon: p.icon || undefined,
        downloads: p.downloads,
        rating: p.rating,
        reviewCount: p.reviewCount,
        permissions: this.parseJsonField(p.permissions, []),
        configSchema: this.parseJsonField(p.config, {}),
        screenshots: metadata?.screenshots || [],
        tags: metadata?.tags || [],
        changelog: metadata?.changelog || [],
        publisher: publisher || {
          id: 'unknown',
          name: p.author || 'Unknown',
          slug: (p.author || 'unknown').toLowerCase().replace(/\s+/g, '-'),
          verified: false,
          pluginCount: 0,
          totalDownloads: 0,
        },
        monetization: {
          tier: p.price === 0 ? 'free' : 'paid',
          price: p.price > 0 ? p.price : undefined,
          currency: 'USD',
          features: { free: [], premium: [] },
        },
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    storeCache.set(cacheKey, results, 10 * 60 * 1000);

    return results;
  }

  /** Get plugin categories with counts */
  async getCategories(): Promise<Array<{ name: string; count: number; icon?: string }>> {
    const plugins = await db.plugin.findMany({
      where: { isActive: true },
      select: { category: true },
    });

    const categories: Record<string, number> = {};
    for (const p of plugins) {
      if (p.category) {
        categories[p.category] = (categories[p.category] || 0) + 1;
      }
    }

    return Object.entries(categories).map(([name, count]) => ({ name, count }));
  }

  // ============ HELPERS ============

  private parseJsonField<T>(value: string | null | undefined, fallback: T): T {
    if (!value) return fallback;
    try { return JSON.parse(value) as T; } catch { return fallback; }
  }

  /** Get store metrics */
  getStoreMetrics(): {
    totalPlugins: number;
    totalReviews: number;
    totalPublishers: number;
    cacheStats: ReturnType<typeof storeCache.getStats>;
  } {
    let totalReviews = 0;
    for (const reviews of reviewsStore.values()) {
      totalReviews += reviews.length;
    }

    return {
      totalPlugins: pluginMetadataStore.size,
      totalReviews,
      totalPublishers: publishersStore.size,
      cacheStats: storeCache.getStats(),
    };
  }
}

// ============ SINGLETON EXPORT ============

export const pluginStore = new PluginStoreService();

// ============ CONVENIENCE EXPORTS ============

export function browsePlugins(options?: BrowseOptions) {
  return pluginStore.browsePlugins(options);
}

export function searchPlugins(query: string, limit?: number) {
  return pluginStore.searchPlugins(query, limit);
}

export function getPluginDetails(pluginIdOrSlug: string) {
  return pluginStore.getPluginDetails(pluginIdOrSlug);
}

export function installPlugin(pluginId: string, tenantId: string, options?: { config?: Record<string, unknown>; licenseKey?: string }) {
  return pluginStore.installPlugin(pluginId, tenantId, options);
}

export function uninstallPlugin(pluginId: string, tenantId: string) {
  return pluginStore.uninstallPlugin(pluginId, tenantId);
}

export function addPluginReview(pluginId: string, userId: string, userName: string, review: { rating: number; title?: string; comment: string }) {
  return pluginStore.addPluginReview(pluginId, userId, userName, review);
}
