import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ============ RATE LIMITING (in-memory for middleware) ============

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(key: string, windowMs: number, maxRequests: number): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfter: Math.ceil((entry.resetTime - now) / 1000),
    };
  }

  entry.count += 1;
  return { allowed: true };
}

// Cleanup expired rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);

// ============ SECURITY HEADERS ============

const securityHeaders: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
  'X-DNS-Prefetch-Control': 'on',
};

// Content Security Policy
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
].join('; ');

// ============ CORS CONFIG ============

const allowedOrigins = [
  process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com',
  'http://localhost:3000',
];

const corsMethods = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
const corsHeaders = 'Content-Type, Authorization, X-Requested-With, X-CSRF-Token';

// ============ REDIRECT MAP ============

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

  // 1. Handle redirects
  const redirectTarget = redirects[pathname];
  if (redirectTarget) {
    return NextResponse.redirect(new URL(redirectTarget, origin), 308);
  }

  // 2. Rate limiting on auth endpoints
  if (pathname.startsWith('/api/auth/')) {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';

    // Stricter rate limit for login/register
    if (pathname.includes('/logins') || pathname.includes('/register') || pathname.includes('/reset-password')) {
      const result = checkRateLimit(`auth:${ip}`, 15 * 60 * 1000, 10);
      if (!result.allowed) {
        return new NextResponse(
          JSON.stringify({ error: 'Too many requests. Please try again later.', retryAfter: result.retryAfter }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': String(result.retryAfter || 60),
            },
          }
        );
      }
    }

    // General auth rate limit
    const result = checkRateLimit(`api-auth:${ip}`, 60 * 1000, 30);
    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'Rate limit exceeded.', retryAfter: result.retryAfter }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(result.retryAfter || 30),
          },
        }
      );
    }
  }

  // 3. General API rate limiting
  if (pathname.startsWith('/api/')) {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
    const result = checkRateLimit(`api:${ip}`, 60 * 1000, 60);

    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'API rate limit exceeded.', retryAfter: result.retryAfter }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(result.retryAfter || 30),
          },
        }
      );
    }
  }

  // 4. Handle CORS for API routes
  if (pathname.startsWith('/api/')) {
    // Handle preflight
    if (request.method === 'OPTIONS') {
      const origin = request.headers.get('origin') || '';
      const isAllowed = allowedOrigins.includes(origin);

      const response = new NextResponse(null, { status: 204 });
      if (isAllowed) {
        response.headers.set('Access-Control-Allow-Origin', origin);
      }
      response.headers.set('Access-Control-Allow-Methods', corsMethods);
      response.headers.set('Access-Control-Allow-Headers', corsHeaders);
      response.headers.set('Access-Control-Max-Age', '86400');
      return response;
    }

    const response = NextResponse.next();
    const requestOrigin = request.headers.get('origin') || '';
    if (allowedOrigins.includes(requestOrigin)) {
      response.headers.set('Access-Control-Allow-Origin', requestOrigin);
      response.headers.set('Access-Control-Allow-Methods', corsMethods);
      response.headers.set('Access-Control-Allow-Headers', corsHeaders);
    }
    return response;
  }

  // 5. Apply security headers for non-API routes
  const response = NextResponse.next();

  // Set security headers
  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }

  // Set CSP header
  response.headers.set('Content-Security-Policy', cspHeader);

  // Cache static assets
  if (pathname.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  // Cache HTML pages for a short time
  if (!pathname.startsWith('/_next')) {
    response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  }

  return response;
}

// ============ MATCHER ============

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)',
  ],
};
