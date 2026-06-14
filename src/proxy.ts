import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ============ RATE LIMITING (sliding window) ============

const rateLimitMap = new Map<string, { timestamps: number[]; burstCount: number; burstStart: number }>();

function checkRateLimit(key: string, windowMs: number, maxRequests: number, burstMax = 0): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now - entry.burstStart > 60000) {
    rateLimitMap.set(key, { timestamps: [now], burstCount: 1, burstStart: now });
    return { allowed: true };
  }

  // Remove expired timestamps
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  // Burst detection
  if (burstMax > 0 && entry.burstCount >= burstMax && now - entry.burstStart < 10000) {
    return { allowed: false, retryAfter: 10 };
  }

  if (entry.timestamps.length >= maxRequests) {
    return { allowed: false, retryAfter: Math.ceil((entry.timestamps[0] + windowMs - now) / 1000) };
  }

  entry.timestamps.push(now);
  entry.burstCount++;
  return { allowed: true };
}

// Cleanup expired entries
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    entry.timestamps = entry.timestamps.filter((t) => now - t < 3600000);
    if (entry.timestamps.length === 0) rateLimitMap.delete(key);
  }
}, 5 * 60 * 1000).unref?.();

// ============ WAF PATTERNS ============

const wafPatterns = [
  /(\b(union\s+select|insert\s+into|delete\s+from|drop\s+table|alter\s+table|exec\s*\(|execute\s*\()\b)/i,
  /(\b(or\s+1\s*=\s*1|and\s+1\s*=\s*1|'\s*or\s*'\s*=\s*')\b)/i,
  /(<script[\s>]|javascript\s*:|on\w+\s*=|eval\s*\(|expression\s*\()/i,
  /(\.\.\/|\.\.\\|%2e%2e%2f|%2e%2e\/)/i,
  /(;\s*(rm|curl|wget|bash|sh|nc|netcat|python|perl|ruby|php)\s)/i,
];

function checkWAF(value: string): { blocked: boolean; reason?: string } {
  for (const pattern of wafPatterns) {
    if (pattern.test(value)) {
      return { blocked: true, reason: 'WAF: Suspicious pattern detected' };
    }
  }
  return { blocked: false };
}

// ============ BOT DETECTION ============

const badBots = /(\b(scrapy|curl|wget|python-requests|httpclient|go-http|java\/|perl|ruby|php\/|nikto|sqlmap|nmap|masscan|zgrab)\b)/i;
const goodBots = /(\b(googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebookexternalhit|twitterbot|linkedinbot|applebot)\b)/i;

// ============ SECURITY HEADERS ============

const securityHeaders: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
  'X-DNS-Prefetch-Control': 'on',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  // COEP disabled in dev - 'require-corp' blocks cross-origin resources (fonts, images)
  // 'Cross-Origin-Embedder-Policy': 'require-corp',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
};

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https: http:",
  "media-src 'self' https:",
  "connect-src 'self' https: wss:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

// ============ CORS ============

const allowedOrigins = [
  process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com',
  'http://localhost:3000',
];

const corsMethods = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
const corsHeaders = 'Content-Type, Authorization, X-Requested-With, X-CSRF-Token, X-Tenant-Id';

// ============ REDIRECTS ============

const redirects: Record<string, string> = {
  '/home': '/',
  '/products': '/shop',
  '/store': '/shop',
  '/categories': '/shop',
  '/about-us': '/page/about',
  '/contact-us': '/page/contact',
  '/terms': '/page/terms',
  '/privacy': '/page/privacy',
  '/return-policy': '/page/return-policy',
  '/shipping-policy': '/page/shipping-policy',
};

// ============ PROXY (Next.js 16 convention) ============

export function proxy(request: NextRequest) {
  const { pathname, origin } = request.nextUrl;
  const userAgent = request.headers.get('user-agent') || '';
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';

  // 1. Handle redirects
  const redirectTarget = redirects[pathname];
  if (redirectTarget) {
    return NextResponse.redirect(new URL(redirectTarget, origin), 308);
  }

  // 2. Bot detection - block bad bots
  if (badBots.test(userAgent) && !goodBots.test(userAgent)) {
    return new NextResponse(JSON.stringify({ error: 'Access denied' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 3. WAF check on URL
  const wafResult = checkWAF(pathname + request.nextUrl.search);
  if (wafResult.blocked) {
    return new NextResponse(JSON.stringify({ error: 'Request blocked by WAF' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 4. API route handling
  if (pathname.startsWith('/api/')) {
    // Auth endpoints - strict rate limiting
    if (pathname.startsWith('/api/auth/')) {
      if (pathname.includes('/logins') || pathname.includes('/register') || pathname.includes('/reset-password')) {
        const result = checkRateLimit(`auth:${ip}`, 15 * 60 * 1000, 10, 5);
        if (!result.allowed) {
          return new NextResponse(
            JSON.stringify({ error: 'Too many auth attempts. Please try again later.', retryAfter: result.retryAfter }),
            { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': String(result.retryAfter || 60) } }
          );
        }
      }

      const result = checkRateLimit(`api-auth:${ip}`, 60 * 1000, 30);
      if (!result.allowed) {
        return new NextResponse(
          JSON.stringify({ error: 'Rate limit exceeded.', retryAfter: result.retryAfter }),
          { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': String(result.retryAfter || 30) } }
        );
      }
    }

    // General API rate limiting - tiered
    const authHeader = request.headers.get('authorization');
    const tenantHeader = request.headers.get('x-tenant-id');
    const rateLimitKey = authHeader ? `api:${tenantHeader || ip}` : `api:${ip}`;
    const maxReqs = authHeader ? 120 : 60; // Authenticated users get higher limits

    const result = checkRateLimit(rateLimitKey, 60 * 1000, maxReqs, 30);
    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'API rate limit exceeded.', retryAfter: result.retryAfter }),
        { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': String(result.retryAfter || 30) } }
      );
    }

    // CORS preflight
    if (request.method === 'OPTIONS') {
      const originHeader = request.headers.get('origin') || '';
      const response = new NextResponse(null, { status: 204 });
      if (allowedOrigins.includes(originHeader)) {
        response.headers.set('Access-Control-Allow-Origin', originHeader);
      }
      response.headers.set('Access-Control-Allow-Methods', corsMethods);
      response.headers.set('Access-Control-Allow-Headers', corsHeaders);
      response.headers.set('Access-Control-Max-Age', '86400');
      return response;
    }

    // CORS for actual requests
    const response = NextResponse.next();
    const requestOrigin = request.headers.get('origin') || '';
    if (allowedOrigins.includes(requestOrigin)) {
      response.headers.set('Access-Control-Allow-Origin', requestOrigin);
      response.headers.set('Access-Control-Allow-Methods', corsMethods);
      response.headers.set('Access-Control-Allow-Headers', corsHeaders);
    }
    return response;
  }

  // 5. Non-API routes - apply security headers
  const response = NextResponse.next();

  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }
  response.headers.set('Content-Security-Policy', cspHeader);

  // Cache static assets
  if (pathname.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (!pathname.startsWith('/_next')) {
    response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)'],
};
