// ============ MULTI-TENANT INFRASTRUCTURE ============
// Production-ready tenant management with subdomain/custom-domain resolution,
// feature flags, limits checking, and tenant context assembly

import { cache } from '@/lib/cache';
import { db } from '@/lib/db';

// ============ TYPES ============

export interface TenantContext {
  tenant: {
    id: string;
    name: string;
    slug: string;
    subdomain: string;
    customDomain: string | null;
    logo: string | null;
    favicon: string | null;
    status: string;
    plan: string;
    dbStrategy: string;
    settings: Record<string, unknown>;
    features: string[];
    limits: Record<string, number>;
    locale: string;
    currency: string;
    timezone: string;
    ownerEmail: string;
    ownerName: string | null;
    trialEndsAt: Date | null;
    suspendedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  };
  subscription: {
    id: string;
    planId: string;
    status: string;
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    trialEndsAt: Date | null;
    canceledAt: Date | null;
    endsAt: Date | null;
    stripeSubscriptionId: string | null;
    stripeCustomerId: string | null;
  } | null;
  theme: {
    id: string;
    themeId: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    headingFont: string;
    borderRadius: string;
    layoutStyle: string;
    headerStyle: string;
    footerStyle: string;
    customCSS: string | null;
    customJS: string | null;
    sections: Record<string, unknown>;
    headerConfig: Record<string, unknown>;
    footerConfig: Record<string, unknown>;
    homepageConfig: Record<string, unknown>;
  } | null;
  features: string[];
  limits: Record<string, number>;
}

export interface CreateTenantInput {
  name: string;
  slug: string;
  subdomain: string;
  customDomain?: string;
  logo?: string;
  ownerEmail: string;
  ownerName?: string;
  plan?: string;
  locale?: string;
  currency?: string;
  timezone?: string;
  dbStrategy?: string;
}

// ============ PLATFORM DOMAIN CONFIG ============

const PLATFORM_DOMAIN = process.env.PLATFORM_DOMAIN || 'shopbd.com';
const PORT_REGEX = /:\d+$/;

// ============ TENANT RESOLUTION ============

/**
 * Resolves a tenant from a host string.
 * Supports subdomain-based resolution (store1.shopbd.com) and custom domains.
 * Returns null for the main platform domain.
 */
export async function resolveTenant(host: string): Promise<TenantContext['tenant'] | null> {
  // Strip port if present
  const cleanHost = host.replace(PORT_REGEX, '').toLowerCase();

  // Check if this is the main platform domain
  if (cleanHost === PLATFORM_DOMAIN || cleanHost === `www.${PLATFORM_DOMAIN}`) {
    return null;
  }

  // Try cache first
  const cacheKey = `tenant:host:${cleanHost}`;
  const cached = cache.get<TenantContext['tenant']>(cacheKey);
  if (cached !== undefined) return cached;

  // Check for subdomain pattern (xxx.shopbd.com)
  if (cleanHost.endsWith(`.${PLATFORM_DOMAIN}`)) {
    const subdomain = cleanHost.replace(`.${PLATFORM_DOMAIN}`, '');
    if (subdomain && subdomain !== 'www') {
      const tenant = await db.tenant.findUnique({
        where: { subdomain },
      });

      if (tenant && tenant.status === 'active') {
        const parsed = parseTenant(tenant);
        cache.set(cacheKey, parsed, 5 * 60 * 1000); // 5 min TTL
        return parsed;
      }
    }
    return null;
  }

  // Check for custom domain
  const tenant = await db.tenant.findUnique({
    where: { customDomain: cleanHost },
  });

  if (tenant && tenant.status === 'active') {
    const parsed = parseTenant(tenant);
    cache.set(cacheKey, parsed, 5 * 60 * 1000);
    return parsed;
  }

  return null;
}

/**
 * Extracts tenant context from an incoming Request.
 * Checks both Host header and x-tenant-id custom header.
 */
export async function getTenantContext(request: Request): Promise<TenantContext | null> {
  // First, try explicit tenant ID header
  const tenantIdHeader = request.headers.get('x-tenant-id');
  if (tenantIdHeader) {
    const context = await buildTenantContextById(tenantIdHeader);
    if (context) return context;
  }

  // Then, resolve from host
  const host = request.headers.get('host');
  if (host) {
    const tenant = await resolveTenant(host);
    if (tenant) {
      return buildTenantContext(tenant);
    }
  }

  return null;
}

/**
 * Creates a new tenant with default theme config.
 */
export async function createTenant(data: CreateTenantInput) {
  // Validate subdomain availability
  const existingSubdomain = await db.tenant.findUnique({
    where: { subdomain: data.subdomain },
  });
  if (existingSubdomain) {
    throw new Error(`Subdomain "${data.subdomain}" is already taken`);
  }

  // Validate slug availability
  const existingSlug = await db.tenant.findUnique({
    where: { slug: data.slug },
  });
  if (existingSlug) {
    throw new Error(`Slug "${data.slug}" is already taken`);
  }

  // Validate custom domain if provided
  if (data.customDomain) {
    const existingDomain = await db.tenant.findUnique({
      where: { customDomain: data.customDomain },
    });
    if (existingDomain) {
      throw new Error(`Custom domain "${data.customDomain}" is already in use`);
    }
  }

  const plan = data.plan || 'free';
  const limits = getDefaultLimitsForPlan(plan);

  const tenant = await db.tenant.create({
    data: {
      name: data.name,
      slug: data.slug,
      subdomain: data.subdomain,
      customDomain: data.customDomain || null,
      logo: data.logo || null,
      ownerEmail: data.ownerEmail,
      ownerName: data.ownerName || null,
      plan,
      dbStrategy: data.dbStrategy || 'shared',
      locale: data.locale || 'en',
      currency: data.currency || 'BDT',
      timezone: data.timezone || 'Asia/Dhaka',
      settings: JSON.stringify({}),
      features: JSON.stringify(getDefaultFeaturesForPlan(plan)),
      limits: JSON.stringify(limits),
      trialEndsAt: plan === 'free' ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) : null,
    },
  });

  // Create default theme config
  await db.tenantThemeConfig.create({
    data: {
      tenantId: tenant.id,
      themeId: 'default',
      primaryColor: '#f59e0b',
      secondaryColor: '#10b981',
      accentColor: '#8b5cf6',
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      fontFamily: 'Inter',
      headingFont: 'Inter',
      borderRadius: '8px',
      layoutStyle: 'fullwidth',
      headerStyle: 'standard',
      footerStyle: 'standard',
      sections: JSON.stringify({}),
      headerConfig: JSON.stringify({
        style: 'standard',
        showSearch: true,
        showCategories: true,
        showCart: true,
        logoPosition: 'left',
        topBarEnabled: false,
        topBarContent: '',
      }),
      footerConfig: JSON.stringify({
        style: 'standard',
        columns: [],
        showNewsletter: true,
        showSocial: true,
        copyrightText: `© ${new Date().getFullYear()} ${data.name}. All rights reserved.`,
      }),
      homepageConfig: JSON.stringify([]),
    },
  });

  // Create default subscription for free plan
  const now = new Date();
  await db.tenantSubscription.create({
    data: {
      tenantId: tenant.id,
      planId: plan,
      status: plan === 'free' ? 'active' : 'trialing',
      currentPeriodStart: now,
      currentPeriodEnd: new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()),
      trialEndsAt: tenant.trialEndsAt,
    },
  });

  // Invalidate any relevant cache entries
  cache.invalidatePattern('tenant:*');

  return tenant;
}

/**
 * Updates tenant data.
 */
export async function updateTenant(id: string, data: Partial<{
  name: string;
  slug: string;
  subdomain: string;
  customDomain: string | null;
  logo: string | null;
  favicon: string | null;
  status: string;
  plan: string;
  dbStrategy: string;
  settings: Record<string, unknown>;
  locale: string;
  currency: string;
  timezone: string;
  ownerEmail: string;
  ownerName: string;
}>) {
  // Check for slug/subdomain/domain conflicts
  if (data.slug) {
    const existing = await db.tenant.findUnique({ where: { slug: data.slug } });
    if (existing && existing.id !== id) {
      throw new Error(`Slug "${data.slug}" is already taken`);
    }
  }

  if (data.subdomain) {
    const existing = await db.tenant.findUnique({ where: { subdomain: data.subdomain } });
    if (existing && existing.id !== id) {
      throw new Error(`Subdomain "${data.subdomain}" is already taken`);
    }
  }

  if (data.customDomain) {
    const existing = await db.tenant.findUnique({ where: { customDomain: data.customDomain } });
    if (existing && existing.id !== id) {
      throw new Error(`Custom domain "${data.customDomain}" is already in use`);
    }
  }

  // Prepare update data — serialize JSON fields
  const updateData: Record<string, unknown> = { ...data };
  if (data.settings && typeof data.settings === 'object') {
    updateData.settings = JSON.stringify(data.settings);
  }

  const tenant = await db.tenant.update({
    where: { id },
    data: updateData,
  });

  // Invalidate cache
  cache.invalidatePattern('tenant:*');

  return tenant;
}

/**
 * Suspends a tenant with a reason.
 */
export async function suspendTenant(id: string, reason: string) {
  const tenant = await db.tenant.update({
    where: { id },
    data: {
      status: 'suspended',
      suspendedAt: new Date(),
      settings: JSON.stringify({
        ...(await getTenantSettings(id)),
        suspensionReason: reason,
      }),
    },
  });

  // Invalidate cache
  cache.invalidatePattern('tenant:*');

  return tenant;
}

/**
 * Checks if a tenant is within plan limits for a specific metric.
 */
export async function checkTenantLimits(tenantId: string, metric: string): Promise<boolean> {
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { limits: true, plan: true },
  });

  if (!tenant) return false;

  const limits: Record<string, number> = JSON.parse(tenant.limits || '{}');
  const limit = limits[metric];

  // If no limit defined, assume unlimited
  if (limit === undefined || limit === -1) return true;

  // Get current usage based on metric
  const currentUsage = await getCurrentUsage(tenantId, metric);
  return currentUsage < limit;
}

/**
 * Returns parsed tenant settings.
 */
export async function getTenantSettings(tenantId: string): Promise<Record<string, any>> {
  const cacheKey = `tenant:settings:${tenantId}`;
  const cached = cache.get<Record<string, any>>(cacheKey);
  if (cached !== undefined) return cached;

  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { settings: true },
  });

  if (!tenant) return {};

  const settings = JSON.parse(tenant.settings || '{}');
  cache.set(cacheKey, settings, 10 * 60 * 1000);
  return settings;
}

/**
 * Adds a feature flag to a tenant.
 */
export async function addFeatureFlag(tenantId: string, feature: string): Promise<void> {
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { features: true },
  });

  if (!tenant) throw new Error('Tenant not found');

  const features: string[] = JSON.parse(tenant.features || '[]');
  if (!features.includes(feature)) {
    features.push(feature);
    await db.tenant.update({
      where: { id: tenantId },
      data: { features: JSON.stringify(features) },
    });
  }

  cache.invalidatePattern(`tenant:*${tenantId}*`);
}

/**
 * Removes a feature flag from a tenant.
 */
export async function removeFeatureFlag(tenantId: string, feature: string): Promise<void> {
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { features: true },
  });

  if (!tenant) throw new Error('Tenant not found');

  const features: string[] = JSON.parse(tenant.features || '[]');
  const updated = features.filter((f) => f !== feature);
  await db.tenant.update({
    where: { id: tenantId },
    data: { features: JSON.stringify(updated) },
  });

  cache.invalidatePattern(`tenant:*${tenantId}*`);
}

/**
 * Checks if a tenant has a specific feature flag enabled.
 */
export async function hasFeature(tenantId: string, feature: string): Promise<boolean> {
  const cacheKey = `tenant:feature:${tenantId}:${feature}`;
  const cached = cache.get<boolean>(cacheKey);
  if (cached !== undefined) return cached;

  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { features: true },
  });

  if (!tenant) return false;

  const features: string[] = JSON.parse(tenant.features || '[]');
  const result = features.includes(feature);
  cache.set(cacheKey, result, 5 * 60 * 1000);
  return result;
}

// ============ HELPER FUNCTIONS ============

/**
 * Parse a Prisma Tenant record into a clean tenant object with parsed JSON fields.
 */
function parseTenant(tenant: {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  customDomain: string | null;
  logo: string | null;
  favicon: string | null;
  status: string;
  plan: string;
  dbStrategy: string;
  settings: string;
  features: string;
  limits: string;
  locale: string;
  currency: string;
  timezone: string;
  ownerEmail: string;
  ownerName: string | null;
  trialEndsAt: Date | null;
  suspendedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): TenantContext['tenant'] {
  return {
    id: tenant.id,
    name: tenant.name,
    slug: tenant.slug,
    subdomain: tenant.subdomain,
    customDomain: tenant.customDomain,
    logo: tenant.logo,
    favicon: tenant.favicon,
    status: tenant.status,
    plan: tenant.plan,
    dbStrategy: tenant.dbStrategy,
    settings: JSON.parse(tenant.settings || '{}'),
    features: JSON.parse(tenant.features || '[]'),
    limits: JSON.parse(tenant.limits || '{}'),
    locale: tenant.locale,
    currency: tenant.currency,
    timezone: tenant.timezone,
    ownerEmail: tenant.ownerEmail,
    ownerName: tenant.ownerName,
    trialEndsAt: tenant.trialEndsAt,
    suspendedAt: tenant.suspendedAt,
    createdAt: tenant.createdAt,
    updatedAt: tenant.updatedAt,
  };
}

/**
 * Build a full TenantContext from a tenant object.
 */
async function buildTenantContext(tenant: TenantContext['tenant']): Promise<TenantContext> {
  // Fetch subscription
  const subscription = await db.tenantSubscription.findUnique({
    where: { tenantId: tenant.id },
  });

  // Fetch theme
  const themeConfig = await db.tenantThemeConfig.findUnique({
    where: { tenantId: tenant.id },
  });

  return {
    tenant,
    subscription: subscription ? {
      id: subscription.id,
      planId: subscription.planId,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      trialEndsAt: subscription.trialEndsAt,
      canceledAt: subscription.canceledAt,
      endsAt: subscription.endsAt,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      stripeCustomerId: subscription.stripeCustomerId,
    } : null,
    theme: themeConfig ? {
      id: themeConfig.id,
      themeId: themeConfig.themeId,
      primaryColor: themeConfig.primaryColor,
      secondaryColor: themeConfig.secondaryColor,
      accentColor: themeConfig.accentColor,
      backgroundColor: themeConfig.backgroundColor,
      textColor: themeConfig.textColor,
      fontFamily: themeConfig.fontFamily,
      headingFont: themeConfig.headingFont,
      borderRadius: themeConfig.borderRadius,
      layoutStyle: themeConfig.layoutStyle,
      headerStyle: themeConfig.headerStyle,
      footerStyle: themeConfig.footerStyle,
      customCSS: themeConfig.customCSS,
      customJS: themeConfig.customJS,
      sections: JSON.parse(themeConfig.sections || '{}'),
      headerConfig: JSON.parse(themeConfig.headerConfig || '{}'),
      footerConfig: JSON.parse(themeConfig.footerConfig || '{}'),
      homepageConfig: JSON.parse(themeConfig.homepageConfig || '{}'),
    } : null,
    features: tenant.features,
    limits: tenant.limits,
  };
}

/**
 * Build a TenantContext by tenant ID.
 */
async function buildTenantContextById(tenantId: string): Promise<TenantContext | null> {
  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant || tenant.status !== 'active') return null;

  return buildTenantContext(parseTenant(tenant));
}

/**
 * Get current usage for a specific metric.
 */
async function getCurrentUsage(tenantId: string, metric: string): Promise<number> {
  // Get the subscription for this tenant
  const subscription = await db.tenantSubscription.findUnique({
    where: { tenantId: tenantId },
  });

  if (!subscription) return 0;

  const currentPeriod = formatPeriod(new Date());

  // Check usage records
  const usageRecord = await db.usageRecord.findUnique({
    where: {
      subscriptionId_metric_period: {
        subscriptionId: subscription.id,
        metric,
        period: currentPeriod,
      },
    },
  });

  if (usageRecord) return usageRecord.value;

  // For certain metrics, fall back to counting actual records
  switch (metric) {
    case 'maxProducts': {
      // Count products from the tenant's store (would need tenant-scoped product model)
      return 0;
    }
    case 'maxUsers': {
      const count = await db.tenantUser.count({
        where: { tenantId },
      });
      return count;
    }
    case 'maxApiKeys': {
      const count = await db.apiKey.count({
        where: { tenantId, isActive: true },
      });
      return count;
    }
    case 'maxWebhooks': {
      const count = await db.webhook.count({
        where: { tenantId, isActive: true },
      });
      return count;
    }
    default:
      return 0;
  }
}

/**
 * Format a date as YYYY-MM period string.
 */
function formatPeriod(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Get default limits for a plan.
 */
function getDefaultLimitsForPlan(plan: string): Record<string, number> {
  const limits: Record<string, Record<string, number>> = {
    free: {
      maxProducts: 50,
      maxOrders: 100,
      maxUsers: 3,
      storageMb: 100,
      apiCalls: 1000,
      maxApiKeys: 2,
      maxWebhooks: 2,
    },
    starter: {
      maxProducts: 500,
      maxOrders: 1000,
      maxUsers: 10,
      storageMb: 1024,
      apiCalls: 10000,
      maxApiKeys: 5,
      maxWebhooks: 5,
    },
    professional: {
      maxProducts: 5000,
      maxOrders: 10000,
      maxUsers: 25,
      storageMb: 5120,
      apiCalls: 100000,
      maxApiKeys: 15,
      maxWebhooks: 15,
    },
    business: {
      maxProducts: 25000,
      maxOrders: 50000,
      maxUsers: 100,
      storageMb: 25600,
      apiCalls: 500000,
      maxApiKeys: 50,
      maxWebhooks: 25,
    },
    enterprise: {
      maxProducts: -1, // unlimited
      maxOrders: -1,
      maxUsers: -1,
      storageMb: -1,
      apiCalls: -1,
      maxApiKeys: -1,
      maxWebhooks: -1,
    },
  };

  return limits[plan] || limits.free;
}

/**
 * Get default features for a plan.
 */
function getDefaultFeaturesForPlan(plan: string): string[] {
  const features: Record<string, string[]> = {
    free: [
      'basic_analytics',
      'standard_themes',
    ],
    starter: [
      'basic_analytics',
      'standard_themes',
      'custom_domain',
      'email_notifications',
    ],
    professional: [
      'basic_analytics',
      'advanced_analytics',
      'standard_themes',
      'premium_themes',
      'custom_domain',
      'email_notifications',
      'api_access',
      'webhooks',
      'custom_css',
    ],
    business: [
      'basic_analytics',
      'advanced_analytics',
      'standard_themes',
      'premium_themes',
      'custom_domain',
      'email_notifications',
      'api_access',
      'webhooks',
      'custom_css',
      'custom_js',
      'bulk_import',
      'priority_support',
    ],
    enterprise: [
      'basic_analytics',
      'advanced_analytics',
      'standard_themes',
      'premium_themes',
      'custom_domain',
      'email_notifications',
      'api_access',
      'webhooks',
      'custom_css',
      'custom_js',
      'bulk_import',
      'priority_support',
      'sso',
      'audit_logs',
      'dedicated_support',
      'custom_integrations',
      'white_label',
    ],
  };

  return features[plan] || features.free;
}
