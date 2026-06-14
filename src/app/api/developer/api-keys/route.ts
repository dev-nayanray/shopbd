// ============ DEVELOPER API KEYS ROUTE - LIST & CREATE ============

import { NextRequest, NextResponse } from 'next/server';
import { generateApiKey, listApiKeys, type CreateApiKeyOptions, type ApiKeyScope, type ApiKeyEnvironment } from '@/lib/developer/api-keys';
import { observability } from '@/lib/observability';
import { rateLimit, getClientKey } from '@/lib/rate-limit';

/**
 * GET /api/developer/api-keys
 * List all API keys for the authenticated tenant.
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Rate limiting
    const rateLimitResult = rateLimit(getClientKey(request, 'developer:api-keys:list'), {
      windowMs: 60 * 1000,
      maxRequests: 30,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(rateLimitResult.remaining + 1),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
            'Retry-After': String(rateLimitResult.retryAfter),
          },
        }
      );
    }

    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required (via X-Tenant-ID header or tenantId query param)' }, { status: 400 });
    }

    const apiKeys = await listApiKeys(tenantId);

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/api-keys', 200, durationMs);

    return NextResponse.json({
      success: true,
      data: apiKeys,
    }, {
      headers: {
        'X-RateLimit-Limit': '30',
        'X-RateLimit-Remaining': String(rateLimitResult.remaining),
        'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
      },
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/api-keys', 500, durationMs);

    console.error('Error listing API keys:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to list API keys' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/developer/api-keys
 * Create a new API key for the authenticated tenant.
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Rate limiting (stricter for creation)
    const rateLimitResult = rateLimit(getClientKey(request, 'developer:api-keys:create'), {
      windowMs: 60 * 1000,
      maxRequests: 10,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(rateLimitResult.remaining + 1),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
            'Retry-After': String(rateLimitResult.retryAfter),
          },
        }
      );
    }

    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required (via X-Tenant-ID header or tenantId query param)' }, { status: 400 });
    }

    const body = await request.json();
    const { name, scope, environment, permissions, rateLimitWindowMs, rateLimitMaxRequests, expiresAt } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: 'name is required' }, { status: 400 });
    }

    if (!scope || !['read', 'write', 'admin'].includes(scope)) {
      return NextResponse.json({ success: false, error: 'scope is required and must be one of: read, write, admin' }, { status: 400 });
    }

    const options: CreateApiKeyOptions = {
      name,
      scope: scope as ApiKeyScope,
      environment: environment as ApiKeyEnvironment | undefined,
      permissions,
      rateLimitWindowMs,
      rateLimitMaxRequests,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    };

    const result = await generateApiKey(tenantId, options);

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('POST', '/api/developer/api-keys', 201, durationMs);

    return NextResponse.json({
      success: true,
      data: result.apiKey,
      key: result.key, // Only returned once on creation
    }, { status: 201 });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('POST', '/api/developer/api-keys', 500, durationMs);

    const message = error instanceof Error ? error.message : 'Failed to generate API key';
    const status = message.includes('limit') || message.includes('Invalid') ? 400 : 500;

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
