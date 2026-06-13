// ============ IN-MEMORY RATE LIMITER ============

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

// In-memory store keyed by "ip:endpoint"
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

export interface RateLimitOptions {
  /** Time window in milliseconds (default: 60000 = 1 minute) */
  windowMs?: number;
  /** Maximum number of requests within the window (default: 10) */
  maxRequests?: number;
}

/**
 * Check if a request should be rate-limited.
 * Uses an in-memory sliding window counter keyed by IP + endpoint.
 *
 * @param key - Unique identifier (typically IP + endpoint path)
 * @param options - Window size and max requests
 * @returns Rate limit result with allowed status and metadata
 */
export function rateLimit(
  key: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const { windowMs = 60 * 1000, maxRequests = 10 } = options;
  const now = Date.now();
  const resetTime = now + windowMs;

  const entry = rateLimitStore.get(key);

  // No existing entry or window has expired — start fresh
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime,
    };
  }

  // Within the current window
  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
      retryAfter: Math.ceil((entry.resetTime - now) / 1000),
    };
  }

  // Increment the counter
  entry.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}

/**
 * Create a rate limiter with pre-configured options.
 * Returns a function you can call with just the key.
 */
export function createRateLimiter(options: RateLimitOptions = {}) {
  return (key: string): RateLimitResult => rateLimit(key, options);
}

/**
 * Pre-configured rate limiters for common auth endpoints
 */
export const authRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
});

export const loginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 10,
});

export const apiRateLimit = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 60,
});

/**
 * Extract a client identifier from a request.
 * Uses X-Forwarded-For header or falls back to a generic key.
 */
export function getClientKey(request: Request, endpoint: string): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
  return `${ip}:${endpoint}`;
}
