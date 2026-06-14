// ============ DEVELOPER DOCS ROUTE - OPENAPI SPEC ============

import { NextRequest, NextResponse } from 'next/server';
import { getOpenAPISpec, getOpenAPISpecJson } from '@/lib/developer/openapi';
import { observability } from '@/lib/observability';
import { rateLimit, getClientKey } from '@/lib/rate-limit';

/**
 * GET /api/developer/docs
 * Get the OpenAPI 3.1 specification for the CommerceOS API.
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Rate limiting
    const rateLimitResult = rateLimit(getClientKey(request, 'developer:docs'), {
      windowMs: 60 * 1000,
      maxRequests: 30,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitResult.retryAfter),
          },
        }
      );
    }

    const url = new URL(request.url);
    const format = url.searchParams.get('format') ?? 'json';

    if (format === 'yaml') {
      // Return as YAML-like formatted string (simplified)
      const spec = getOpenAPISpec();
      const durationMs = Date.now() - startTime;
      observability.measureApiResponse('GET', '/api/developer/docs', 200, durationMs);

      return new NextResponse(JSON.stringify(spec, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': '30',
          'X-RateLimit-Remaining': String(rateLimitResult.remaining),
          'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
        },
      });
    }

    // Default: return JSON
    const specJson = getOpenAPISpecJson();
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/docs', 200, durationMs);

    return new NextResponse(specJson, {
      headers: {
        'Content-Type': 'application/json',
        'X-RateLimit-Limit': '30',
        'X-RateLimit-Remaining': String(rateLimitResult.remaining),
        'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
        'Cache-Control': 'public, max-age=1800', // Cache for 30 minutes
      },
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/docs', 500, durationMs);

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate API documentation' },
      { status: 500 }
    );
  }
}
