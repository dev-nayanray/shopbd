// ============ ENHANCED API KEY MANAGEMENT - DEVELOPER PLATFORM ============
// Production-grade API key system with prefix-based identification,
// SHA-256 hashing, validation, rotation, per-key rate limits,
// permission scoping, and usage tracking

import { randomBytes, createHash } from 'crypto';
import { cache } from '@/lib/cache';
import { db } from '@/lib/db';
import { eventBus } from '@/lib/event-bus';
import { observability } from '@/lib/observability';

// ============ CONSTANTS ============

/** Prefix-based key identification by environment and scope */
const KEY_PREFIXES: Record<string, string> = {
  live_read: 'sk_live_ro_',
  live_write: 'sk_live_rw_',
  live_admin: 'sk_live_ad_',
  test_read: 'sk_test_ro_',
  test_write: 'sk_test_rw_',
  test_admin: 'sk_test_ad_',
  public: 'pk_live_',
  test_public: 'pk_test_',
};

/** Default key prefix fallback */
const DEFAULT_PREFIX = 'sk_live_rw_';

/** Default expiration: 1 year from creation */
const DEFAULT_EXPIRATION_MS = 365 * 24 * 60 * 60 * 1000;

/** Cache TTL for validated API keys: 5 minutes */
const API_KEY_CACHE_TTL = 5 * 60 * 1000;

/** Length of the random portion in bytes (before hex encoding) */
const KEY_RANDOM_BYTES = 32;

/** Default rate limits per key scope */
const DEFAULT_RATE_LIMITS: Record<string, { windowMs: number; maxRequests: number }> = {
  read: { windowMs: 60 * 1000, maxRequests: 120 },
  write: { windowMs: 60 * 1000, maxRequests: 60 },
  admin: { windowMs: 60 * 1000, maxRequests: 30 },
};

// ============ TYPES ============

/** API key scope/permission level */
export type ApiKeyScope = 'read' | 'write' | 'admin';

/** API key environment */
export type ApiKeyEnvironment = 'live' | 'test';

/** API key with parsed and enriched fields */
export interface ApiKeyRecord {
  id: string;
  tenantId: string;
  name: string;
  keyPrefix: string;
  keyMasked: string;
  type: string;
  environment: ApiKeyEnvironment;
  scope: ApiKeyScope;
  permissions: string[];
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  usageCount: number;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Usage tracking entry for an API key */
export interface ApiKeyUsageEntry {
  timestamp: string;
  endpoint: string;
  method: string;
  statusCode: number;
  responseTimeMs: number;
}

/** Usage summary for an API key */
export interface ApiKeyUsageSummary {
  keyId: string;
  period: string;
  totalRequests: number;
  byEndpoint: Record<string, number>;
  byMethod: Record<string, number>;
  byStatusCode: Record<string, number>;
  averageResponseTimeMs: number;
  errorRate: number;
}

/** In-memory rate limit entry */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/** Result of a rate limit check */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
  limit: number;
  windowMs: number;
}

/** Key creation options */
export interface CreateApiKeyOptions {
  name: string;
  scope: ApiKeyScope;
  environment?: ApiKeyEnvironment;
  permissions?: string[];
  rateLimitWindowMs?: number;
  rateLimitMaxRequests?: number;
  expiresAt?: Date;
}

// ============ IN-MEMORY RATE LIMITER PER KEY ============

const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

// ============ USAGE TRACKING (IN-MEMORY) ============

const usageStore = new Map<string, ApiKeyUsageEntry[]>();
const MAX_USAGE_ENTRIES_PER_KEY = 10000;

// ============ KEY GENERATION ============

/**
 * Generate a new API key with prefix-based identification.
 * Returns both the raw key (shown only once) and the enriched API key record.
 */
export async function generateApiKey(
  tenantId: string,
  options: CreateApiKeyOptions
): Promise<{ key: string; apiKey: ApiKeyRecord }> {
  const logger = observability.createLogger('developer-api-keys');

  // Validate tenant exists
  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) {
    throw new Error('Tenant not found');
  }

  const environment = options.environment ?? 'live';
  const scope = options.scope;
  const permissions = options.permissions ?? deriveDefaultPermissions(scope);

  // Validate scope
  const validScopes: ApiKeyScope[] = ['read', 'write', 'admin'];
  if (!validScopes.includes(scope)) {
    throw new Error(`Invalid scope: ${scope}. Must be one of: ${validScopes.join(', ')}`);
  }

  // Validate permissions against scope
  validatePermissionsForScope(permissions, scope);

  // Check API key limit for tenant
  const existingCount = await db.apiKey.count({
    where: { tenantId, isActive: true },
  });

  const tenantLimits: Record<string, number> = JSON.parse(tenant.limits || '{}');
  const maxApiKeys = tenantLimits.maxApiKeys ?? 10;
  if (maxApiKeys !== -1 && existingCount >= maxApiKeys) {
    throw new Error(`API key limit reached (${maxApiKeys}). Upgrade your plan to add more keys.`);
  }

  // Generate the raw key with prefix-based identification
  const prefixKey = environment === 'test' ? `test_${scope}` : scope === 'admin' ? 'live_admin' : scope === 'write' ? 'live_write' : 'live_read';
  const prefix = KEY_PREFIXES[prefixKey] ?? DEFAULT_PREFIX;
  const randomPart = randomBytes(KEY_RANDOM_BYTES).toString('hex');
  const rawKey = `${prefix}${randomPart}`;

  // Hash the key for secure storage (SHA-256)
  const keyHash = hashKey(rawKey);

  // Derive rate limits
  const defaultLimits = DEFAULT_RATE_LIMITS[scope] ?? DEFAULT_RATE_LIMITS.read;
  const rateLimitWindowMs = options.rateLimitWindowMs ?? defaultLimits.windowMs;
  const rateLimitMaxRequests = options.rateLimitMaxRequests ?? defaultLimits.maxRequests;

  // Determine expiration
  const expiresAt = options.expiresAt ?? new Date(Date.now() + DEFAULT_EXPIRATION_MS);

  const apiKey = await db.apiKey.create({
    data: {
      tenantId,
      name: options.name,
      key: keyHash,
      type: scope,
      permissions: JSON.stringify(permissions),
      expiresAt,
      isActive: true,
    },
  });

  const keyMasked = `${rawKey.substring(0, 12)}...${rawKey.substring(rawKey.length - 4)}`;

  const record = parseApiKeyRecord(apiKey, keyMasked, rateLimitWindowMs, rateLimitMaxRequests);

  logger.info('API key generated', {
    keyId: apiKey.id,
    tenantId,
    scope,
    environment,
  });

  // Publish event
  await eventBus.publish({
    type: 'system.health_check',
    payload: {
      service: 'developer-api-keys',
      status: 'key_generated',
      latencyMs: 0,
    },
  });

  return {
    key: rawKey, // Only returned once — the caller must store this
    apiKey: record,
  };
}

// ============ KEY VALIDATION AND LOOKUP ============

/**
 * Validate an API key by looking it up in the database.
 * Returns the enriched API key record if valid, or null if invalid/expired/revoked.
 */
export async function validateApiKey(key: string): Promise<ApiKeyRecord | null> {
  if (!key || typeof key !== 'string') return null;

  // Determine environment from prefix
  const environment = key.startsWith('sk_test_') || key.startsWith('pk_test_') ? 'test' : 'live';

  // Check cache first (by hash)
  const keyHash = hashKey(key);
  const cacheKey = `apikey:${keyHash}`;
  const cached = cache.get<ApiKeyRecord>(cacheKey);
  if (cached !== undefined) {
    // Check if the cached key is still valid (not expired since caching)
    if (cached.expiresAt && new Date() > new Date(cached.expiresAt)) {
      cache.delete(cacheKey);
      return null;
    }
    return cached;
  }

  // Look up the key hash in the database
  const apiKey = await db.apiKey.findUnique({
    where: { key: keyHash },
  });

  if (!apiKey) return null;

  // Check if key is active
  if (!apiKey.isActive) return null;

  // Check if key is expired
  if (apiKey.expiresAt && new Date() > new Date(apiKey.expiresAt)) {
    // Auto-deactivate expired keys
    await db.apiKey.update({
      where: { id: apiKey.id },
      data: { isActive: false },
    });
    return null;
  }

  // Determine scope from type field
  const scope = parseScopeFromType(apiKey.type);
  const defaultLimits = DEFAULT_RATE_LIMITS[scope] ?? DEFAULT_RATE_LIMITS.read;

  // Update lastUsedAt asynchronously (non-blocking)
  db.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date() },
  }).catch(() => {
    // Silently ignore update failures
  });

  const record = parseApiKeyRecord(apiKey, `${apiKey.type}_****`, defaultLimits.windowMs, defaultLimits.maxRequests);
  record.environment = environment;

  // Cache the validated key
  cache.set(cacheKey, record, API_KEY_CACHE_TTL);

  return record;
}

/**
 * Look up an API key by its ID.
 */
export async function getApiKeyById(id: string): Promise<ApiKeyRecord | null> {
  const apiKey = await db.apiKey.findUnique({ where: { id } });
  if (!apiKey) return null;

  const scope = parseScopeFromType(apiKey.type);
  const defaultLimits = DEFAULT_RATE_LIMITS[scope] ?? DEFAULT_RATE_LIMITS.read;

  return parseApiKeyRecord(apiKey, `${apiKey.type}_****`, defaultLimits.windowMs, defaultLimits.maxRequests);
}

// ============ KEY ROTATION ============

/**
 * Rotate an API key by revoking the old one and generating a new one
 * with the same scope, permissions, and environment.
 */
export async function rotateApiKey(
  id: string
): Promise<{ key: string; apiKey: ApiKeyRecord }> {
  const logger = observability.createLogger('developer-api-keys');

  const existingKey = await db.apiKey.findUnique({ where: { id } });
  if (!existingKey) throw new Error('API key not found');

  // Revoke the old key
  await db.apiKey.update({
    where: { id },
    data: { isActive: false },
  });

  // Invalidate cache for old key
  cache.delete(`apikey:${existingKey.key}`);

  const permissions: string[] = JSON.parse(existingKey.permissions || '[]');
  const scope = parseScopeFromType(existingKey.type);
  const environment = existingKey.type.includes('test') ? 'test' as ApiKeyEnvironment : 'live' as ApiKeyEnvironment;

  // Generate a new key with the same configuration
  const prefixKey = environment === 'test' ? `test_${scope}` : scope === 'admin' ? 'live_admin' : scope === 'write' ? 'live_write' : 'live_read';
  const prefix = KEY_PREFIXES[prefixKey] ?? DEFAULT_PREFIX;
  const randomPart = randomBytes(KEY_RANDOM_BYTES).toString('hex');
  const rawKey = `${prefix}${randomPart}`;
  const keyHash = hashKey(rawKey);

  const defaultLimits = DEFAULT_RATE_LIMITS[scope] ?? DEFAULT_RATE_LIMITS.read;

  const newApiKey = await db.apiKey.create({
    data: {
      tenantId: existingKey.tenantId,
      name: `${existingKey.name} (rotated)`,
      key: keyHash,
      type: existingKey.type,
      permissions: existingKey.permissions,
      expiresAt: new Date(Date.now() + DEFAULT_EXPIRATION_MS),
      isActive: true,
    },
  });

  const keyMasked = `${rawKey.substring(0, 12)}...${rawKey.substring(rawKey.length - 4)}`;

  logger.info('API key rotated', {
    oldKeyId: id,
    newKeyId: newApiKey.id,
    tenantId: existingKey.tenantId,
  });

  return {
    key: rawKey,
    apiKey: parseApiKeyRecord(newApiKey, keyMasked, defaultLimits.windowMs, defaultLimits.maxRequests),
  };
}

// ============ KEY UPDATE ============

/**
 * Update an API key's metadata (name, permissions, rate limits, expiration).
 */
export async function updateApiKey(
  id: string,
  updates: Partial<{
    name: string;
    permissions: string[];
    scope: ApiKeyScope;
    rateLimitWindowMs: number;
    rateLimitMaxRequests: number;
    expiresAt: Date;
    isActive: boolean;
  }>
): Promise<ApiKeyRecord> {
  const existing = await db.apiKey.findUnique({ where: { id } });
  if (!existing) throw new Error('API key not found');

  const updateData: Record<string, unknown> = {};

  if (updates.name !== undefined) {
    updateData.name = updates.name;
  }
  if (updates.permissions !== undefined) {
    const scope = updates.scope ?? parseScopeFromType(existing.type);
    validatePermissionsForScope(updates.permissions, scope);
    updateData.permissions = JSON.stringify(updates.permissions);
  }
  if (updates.scope !== undefined) {
    updateData.type = updates.scope;
  }
  if (updates.expiresAt !== undefined) {
    updateData.expiresAt = updates.expiresAt;
  }
  if (updates.isActive !== undefined) {
    updateData.isActive = updates.isActive;
    // Invalidate cache when deactivating
    if (!updates.isActive) {
      cache.delete(`apikey:${existing.key}`);
    }
  }

  const updated = await db.apiKey.update({
    where: { id },
    data: updateData,
  });

  // Invalidate cache
  cache.delete(`apikey:${updated.key}`);

  const scope = parseScopeFromType(updated.type);
  const defaultLimits = DEFAULT_RATE_LIMITS[scope] ?? DEFAULT_RATE_LIMITS.read;

  return parseApiKeyRecord(
    updated,
    `${updated.type}_****`,
    updates.rateLimitWindowMs ?? defaultLimits.windowMs,
    updates.rateLimitMaxRequests ?? defaultLimits.maxRequests
  );
}

// ============ KEY DELETION ============

/**
 * Delete an API key permanently.
 */
export async function deleteApiKey(id: string): Promise<void> {
  const apiKey = await db.apiKey.findUnique({ where: { id } });
  if (!apiKey) throw new Error('API key not found');

  // Invalidate cache
  cache.delete(`apikey:${apiKey.key}`);

  // Clean up usage store
  usageStore.delete(id);

  await db.apiKey.delete({ where: { id } });
}

// ============ KEY LISTING ============

/**
 * List all API keys for a tenant.
 * Returns keys with masked identifiers (actual key values are never exposed).
 */
export async function listApiKeys(tenantId: string): Promise<ApiKeyRecord[]> {
  const apiKeys = await db.apiKey.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
  });

  return apiKeys.map((apiKey) => {
    const scope = parseScopeFromType(apiKey.type);
    const defaultLimits = DEFAULT_RATE_LIMITS[scope] ?? DEFAULT_RATE_LIMITS.read;
    const maskedKey = `${apiKey.type}_${apiKey.id.substring(0, 8)}...****`;
    return parseApiKeyRecord(apiKey, maskedKey, defaultLimits.windowMs, defaultLimits.maxRequests);
  });
}

// ============ RATE LIMITING PER KEY ============

/**
 * Check the rate limit for an API key.
 */
export function checkRateLimit(keyId: string, apiKey: ApiKeyRecord): RateLimitResult {
  const key = `ratelimit:${keyId}`;
  const now = Date.now();
  const windowMs = apiKey.rateLimitWindowMs;
  const maxRequests = apiKey.rateLimitMaxRequests;
  const resetTime = now + windowMs;

  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime,
      limit: maxRequests,
      windowMs,
    };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
      retryAfter: Math.ceil((entry.resetTime - now) / 1000),
      limit: maxRequests,
      windowMs,
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetTime: entry.resetTime,
    limit: maxRequests,
    windowMs,
  };
}

// ============ PERMISSION CHECKING ============

/**
 * Check if an API key has a specific permission.
 */
export function hasPermission(apiKey: ApiKeyRecord, permission: string): boolean {
  // Admin permission grants access to everything
  if (apiKey.permissions.includes('admin')) return true;

  // Check for exact permission match
  if (apiKey.permissions.includes(permission)) return true;

  // Check for wildcard resource permission (e.g., "products:write" covers "products:read")
  if (permission.includes(':')) {
    const [resource, action] = permission.split(':');
    if (action === 'read' && apiKey.permissions.includes(`${resource}:write`)) {
      return true;
    }
    if (apiKey.permissions.includes(`${resource}:*`)) {
      return true;
    }
  }

  // Check for "write" implying "read" at the top level
  if (permission === 'read' && apiKey.permissions.includes('write')) {
    return true;
  }

  return false;
}

/**
 * Check if an API key has all the specified permissions.
 */
export function hasAllPermissions(apiKey: ApiKeyRecord, permissions: string[]): boolean {
  return permissions.every((perm) => hasPermission(apiKey, perm));
}

/**
 * Check if an API key has any of the specified permissions.
 */
export function hasAnyPermission(apiKey: ApiKeyRecord, permissions: string[]): boolean {
  return permissions.some((perm) => hasPermission(apiKey, perm));
}

// ============ USAGE TRACKING ============

/**
 * Track API key usage.
 */
export function trackUsage(
  keyId: string,
  entry: ApiKeyUsageEntry
): void {
  const entries = usageStore.get(keyId) ?? [];
  entries.push(entry);

  // Trim if too large
  if (entries.length > MAX_USAGE_ENTRIES_PER_KEY) {
    entries.splice(0, entries.length - MAX_USAGE_ENTRIES_PER_KEY);
  }

  usageStore.set(keyId, entries);
}

/**
 * Get usage summary for an API key over a given period.
 */
export function getUsageSummary(
  keyId: string,
  period: string = new Date().toISOString().substring(0, 7) // YYYY-MM
): ApiKeyUsageSummary {
  const entries = usageStore.get(keyId) ?? [];

  // Filter by period (YYYY-MM matches the start of the timestamp)
  const filtered = entries.filter((e) => e.timestamp.startsWith(period));

  const byEndpoint: Record<string, number> = {};
  const byMethod: Record<string, number> = {};
  const byStatusCode: Record<string, number> = {};
  let totalResponseTime = 0;
  let errorCount = 0;

  for (const entry of filtered) {
    byEndpoint[entry.endpoint] = (byEndpoint[entry.endpoint] || 0) + 1;
    byMethod[entry.method] = (byMethod[entry.method] || 0) + 1;
    byStatusCode[String(entry.statusCode)] = (byStatusCode[String(entry.statusCode)] || 0) + 1;
    totalResponseTime += entry.responseTimeMs;
    if (entry.statusCode >= 400) errorCount++;
  }

  return {
    keyId,
    period,
    totalRequests: filtered.length,
    byEndpoint,
    byMethod,
    byStatusCode,
    averageResponseTimeMs: filtered.length > 0 ? Math.round(totalResponseTime / filtered.length) : 0,
    errorRate: filtered.length > 0 ? Math.round((errorCount / filtered.length) * 100) / 100 : 0,
  };
}

/**
 * Get recent usage entries for an API key.
 */
export function getRecentUsage(keyId: string, limit: number = 100): ApiKeyUsageEntry[] {
  const entries = usageStore.get(keyId) ?? [];
  return entries.slice(-limit);
}

// ============ HELPER FUNCTIONS ============

/**
 * Hash an API key using SHA-256 for secure storage.
 * Only the hash is stored; the raw key cannot be recovered.
 */
export function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

/**
 * Parse an API key record from the database into a clean output object.
 */
function parseApiKeyRecord(
  apiKey: {
    id: string;
    tenantId: string;
    name: string;
    key: string;
    type: string;
    permissions: string;
    lastUsedAt: Date | null;
    expiresAt: Date | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  },
  displayKey: string,
  rateLimitWindowMs: number,
  rateLimitMaxRequests: number
): ApiKeyRecord {
  const scope = parseScopeFromType(apiKey.type);
  const environment: ApiKeyEnvironment = apiKey.type.includes('test') ? 'test' : 'live';
  const usageCount = usageStore.get(apiKey.id)?.length ?? 0;

  return {
    id: apiKey.id,
    tenantId: apiKey.tenantId,
    name: apiKey.name,
    keyPrefix: displayKey.substring(0, displayKey.indexOf('_') + 1),
    keyMasked: displayKey,
    type: apiKey.type,
    environment,
    scope,
    permissions: JSON.parse(apiKey.permissions || '[]'),
    rateLimitWindowMs,
    rateLimitMaxRequests,
    usageCount,
    lastUsedAt: apiKey.lastUsedAt,
    expiresAt: apiKey.expiresAt,
    isActive: apiKey.isActive,
    createdAt: apiKey.createdAt,
    updatedAt: apiKey.updatedAt,
  };
}

/**
 * Parse the scope (read/write/admin) from the key type field.
 */
function parseScopeFromType(type: string): ApiKeyScope {
  if (type === 'admin') return 'admin';
  if (type === 'write') return 'write';
  return 'read';
}

/**
 * Derive default permissions from a scope.
 */
function deriveDefaultPermissions(scope: ApiKeyScope): string[] {
  switch (scope) {
    case 'admin':
      return ['admin', 'read', 'write', 'products:read', 'products:write', 'orders:read', 'orders:write', 'customers:read', 'customers:write', 'analytics:read', 'settings:read', 'settings:write', 'billing:read', 'webhooks:manage'];
    case 'write':
      return ['read', 'write', 'products:read', 'products:write', 'orders:read', 'orders:write', 'customers:read', 'customers:write'];
    case 'read':
    default:
      return ['read', 'products:read', 'orders:read', 'customers:read', 'analytics:read'];
  }
}

/**
 * Validate that permissions are appropriate for the given scope.
 */
function validatePermissionsForScope(permissions: string[], scope: ApiKeyScope): void {
  const validPermissions = [
    'read', 'write', 'admin',
    'products:read', 'products:write',
    'orders:read', 'orders:write',
    'customers:read', 'customers:write',
    'analytics:read',
    'settings:read', 'settings:write',
    'billing:read',
    'webhooks:manage',
  ];

  for (const perm of permissions) {
    if (!validPermissions.includes(perm)) {
      throw new Error(`Invalid permission: ${perm}`);
    }
  }

  // Scope-level permission validation
  if (scope === 'read' && permissions.some((p) => p.includes('write') || p === 'admin')) {
    throw new Error('Read-scoped keys cannot have write or admin permissions');
  }
  if (scope === 'write' && permissions.some((p) => p === 'admin')) {
    throw new Error('Write-scoped keys cannot have admin permissions');
  }
}
