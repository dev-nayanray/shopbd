// ============ API KEY MANAGEMENT ============
// Production-ready API key system with secure key generation,
// validation, rotation, and permission-based access control

import { randomBytes, createHash } from 'crypto';
import { cache } from '@/lib/cache';
import { db } from '@/lib/db';

// ============ CONSTANTS ============

/** Prefix for different key types */
const KEY_PREFIXES: Record<string, string> = {
  public: 'pk_live_',
  private: 'sk_live_',
  secret: 'sk_secret_',
  test_public: 'pk_test_',
  test_private: 'sk_test_',
};

/** Default expiration: 1 year from now */
const DEFAULT_EXPIRATION_MS = 365 * 24 * 60 * 60 * 1000;

/** Cache TTL for validated API keys: 5 minutes */
const API_KEY_CACHE_TTL = 5 * 60 * 1000;

/** Length of the random portion of the key in bytes (before hex encoding) */
const KEY_RANDOM_BYTES = 32;

// ============ TYPES ============

interface ApiKeyWithParsedPermissions {
  id: string;
  tenantId: string;
  name: string;
  key: string;
  type: string;
  permissions: string[];
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============ KEY GENERATION ============

/**
 * Generate a new API key for a tenant.
 * Returns both the raw key (shown only once) and the persisted API key record.
 */
export async function generateApiKey(
  tenantId: string,
  name: string,
  type: string,
  permissions: string[]
): Promise<{ key: string; apiKey: ApiKeyWithParsedPermissions }> {
  // Validate tenant exists
  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new Error('Tenant not found');

  // Validate key type
  const validTypes = ['public', 'private', 'secret'];
  if (!validTypes.includes(type)) {
    throw new Error(`Invalid key type: ${type}. Must be one of: ${validTypes.join(', ')}`);
  }

  // Validate permissions
  const validPermissions = [
    'read',
    'write',
    'admin',
    'products:read',
    'products:write',
    'orders:read',
    'orders:write',
    'customers:read',
    'customers:write',
    'analytics:read',
    'settings:read',
    'settings:write',
    'billing:read',
    'webhooks:manage',
  ];

  for (const perm of permissions) {
    if (!validPermissions.includes(perm)) {
      throw new Error(`Invalid permission: ${perm}`);
    }
  }

  // Check API key limit for tenant
  const existingCount = await db.apiKey.count({
    where: { tenantId, isActive: true },
  });

  const tenantLimits: Record<string, number> = JSON.parse(tenant.limits || '{}');
  const maxApiKeys = tenantLimits.maxApiKeys ?? 5;
  if (maxApiKeys !== -1 && existingCount >= maxApiKeys) {
    throw new Error(`API key limit reached (${maxApiKeys}). Upgrade your plan to add more keys.`);
  }

  // Generate the raw key
  const prefix = KEY_PREFIXES[type] || 'sk_live_';
  const randomPart = randomBytes(KEY_RANDOM_BYTES).toString('hex');
  const rawKey = `${prefix}${randomPart}`;

  // Hash the key for storage (we only store the hash, never the raw key)
  const keyHash = hashKey(rawKey);

  // Create a display-friendly key identifier (first 8 chars + last 4 chars)
  const keyIdentifier = `${rawKey.substring(0, 12)}...${rawKey.substring(rawKey.length - 4)}`;

  const expiresAt = new Date(Date.now() + DEFAULT_EXPIRATION_MS);

  const apiKey = await db.apiKey.create({
    data: {
      tenantId,
      name,
      key: keyHash,
      type,
      permissions: JSON.stringify(permissions),
      expiresAt,
      isActive: true,
    },
  });

  return {
    key: rawKey, // Only returned once — the caller must store this
    apiKey: parseApiKey(apiKey, keyIdentifier),
  };
}

// ============ KEY VALIDATION ============

/**
 * Validate an API key by looking it up in the database.
 * Returns the API key record if valid, or null if invalid/expired/revoked.
 */
export async function validateApiKey(key: string): Promise<ApiKeyWithParsedPermissions | null> {
  if (!key || typeof key !== 'string') return null;

  // Check cache first (by hash)
  const keyHash = hashKey(key);
  const cacheKey = `apikey:${keyHash}`;
  const cached = cache.get<ApiKeyWithParsedPermissions>(cacheKey);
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

  // Update lastUsedAt asynchronously (non-blocking)
  db.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date() },
  }).catch(() => {
    // Silently ignore update failures
  });

  const result = parseApiKey(apiKey);

  // Cache the validated key
  cache.set(cacheKey, result, API_KEY_CACHE_TTL);

  return result;
}

// ============ KEY REVOCATION ============

/**
 * Revoke (deactivate) an API key.
 */
export async function revokeApiKey(id: string): Promise<void> {
  const apiKey = await db.apiKey.findUnique({ where: { id } });
  if (!apiKey) throw new Error('API key not found');

  await db.apiKey.update({
    where: { id },
    data: { isActive: false },
  });

  // Invalidate any cached entries for this key
  cache.delete(`apikey:${apiKey.key}`);
}

// ============ KEY ROTATION ============

/**
 * Rotate an API key by revoking the old one and generating a new one
 * with the same permissions and type.
 */
export async function rotateApiKey(id: string): Promise<{ key: string; apiKey: ApiKeyWithParsedPermissions }> {
  const existingKey = await db.apiKey.findUnique({ where: { id } });
  if (!existingKey) throw new Error('API key not found');

  // Revoke the old key
  await db.apiKey.update({
    where: { id },
    data: { isActive: false },
  });

  // Invalidate cache for old key
  cache.delete(`apikey:${existingKey.key}`);

  // Generate a new key with the same configuration
  const permissions: string[] = JSON.parse(existingKey.permissions || '[]');
  const prefix = KEY_PREFIXES[existingKey.type] || 'sk_live_';
  const randomPart = randomBytes(KEY_RANDOM_BYTES).toString('hex');
  const rawKey = `${prefix}${randomPart}`;
  const keyHash = hashKey(rawKey);

  const newApiKey = await db.apiKey.create({
    data: {
      tenantId: existingKey.tenantId,
      name: `${existingKey.name} (rotated)`,
      key: keyHash,
      type: existingKey.type,
      permissions: existingKey.permissions, // Same permissions
      expiresAt: new Date(Date.now() + DEFAULT_EXPIRATION_MS),
      isActive: true,
    },
  });

  const keyIdentifier = `${rawKey.substring(0, 12)}...${rawKey.substring(rawKey.length - 4)}`;

  return {
    key: rawKey,
    apiKey: parseApiKey(newApiKey, keyIdentifier),
  };
}

// ============ KEY LISTING ============

/**
 * List all API keys for a tenant.
 * Returns keys with parsed permissions (the actual key values are never exposed).
 */
export async function listApiKeys(tenantId: string): Promise<ApiKeyWithParsedPermissions[]> {
  const apiKeys = await db.apiKey.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
  });

  return apiKeys.map((apiKey) => {
    // Generate a masked identifier instead of showing the hash
    const maskedKey = `${apiKey.type}_${apiKey.id.substring(0, 8)}...****`;
    return parseApiKey(apiKey, maskedKey);
  });
}

// ============ PERMISSION CHECKING ============

/**
 * Check if an API key has a specific permission.
 */
export function hasPermission(apiKey: ApiKeyWithParsedPermissions, permission: string): boolean {
  // Admin permission grants access to everything
  if (apiKey.permissions.includes('admin')) return true;

  // Check for exact permission match
  if (apiKey.permissions.includes(permission)) return true;

  // Check for wildcard resource permission (e.g., "products:write" covers "products:read")
  if (permission.includes(':')) {
    const [resource, action] = permission.split(':');
    // Write implies read
    if (action === 'read' && apiKey.permissions.includes(`${resource}:write`)) {
      return true;
    }
    // Check for resource-level wildcard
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
export function hasAllPermissions(
  apiKey: ApiKeyWithParsedPermissions,
  permissions: string[]
): boolean {
  return permissions.every((perm) => hasPermission(apiKey, perm));
}

/**
 * Check if an API key has any of the specified permissions.
 */
export function hasAnyPermission(
  apiKey: ApiKeyWithParsedPermissions,
  permissions: string[]
): boolean {
  return permissions.some((perm) => hasPermission(apiKey, perm));
}

// ============ HELPER FUNCTIONS ============

/**
 * Hash an API key using SHA-256 for secure storage.
 * We store only the hash so that even if the database is compromised,
 * the actual API keys cannot be recovered.
 */
function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

/**
 * Parse an API key record from the database into a clean output object.
 * The `key` field in the output is a masked identifier, never the actual key or hash.
 */
function parseApiKey(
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
  displayKey?: string
): ApiKeyWithParsedPermissions {
  return {
    id: apiKey.id,
    tenantId: apiKey.tenantId,
    name: apiKey.name,
    key: displayKey || `${apiKey.type}_****`, // Never expose the hash or raw key
    type: apiKey.type,
    permissions: JSON.parse(apiKey.permissions || '[]'),
    lastUsedAt: apiKey.lastUsedAt,
    expiresAt: apiKey.expiresAt,
    isActive: apiKey.isActive,
    createdAt: apiKey.createdAt,
    updatedAt: apiKey.updatedAt,
  };
}
