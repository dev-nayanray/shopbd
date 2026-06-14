// ============ DEVELOPER API KEY BY ID ROUTE - GET, UPDATE, DELETE, ROTATE ============

import { NextRequest, NextResponse } from 'next/server';
import {
  getApiKeyById,
  updateApiKey,
  deleteApiKey,
  rotateApiKey,
  type ApiKeyScope,
} from '@/lib/developer/api-keys';
import { observability } from '@/lib/observability';
import { rateLimit, getClientKey } from '@/lib/rate-limit';

/**
 * GET /api/developer/api-keys/[id]
 * Get a specific API key by ID.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;

    const rateLimitResult = rateLimit(getClientKey(request, `developer:api-keys:get:${id}`), {
      windowMs: 60 * 1000,
      maxRequests: 30,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        { status: 429 }
      );
    }

    const apiKey = await getApiKeyById(id);
    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not found' }, { status: 404 });
    }

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/api-keys/[id]', 200, durationMs);

    return NextResponse.json({
      success: true,
      data: apiKey,
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/api-keys/[id]', 500, durationMs);

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to get API key' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/developer/api-keys/[id]
 * Update an API key's metadata.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;

    const rateLimitResult = rateLimit(getClientKey(request, `developer:api-keys:update:${id}`), {
      windowMs: 60 * 1000,
      maxRequests: 10,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, permissions, scope, rateLimitWindowMs, rateLimitMaxRequests, expiresAt, isActive } = body;

    const updates: Parameters<typeof updateApiKey>[1] = {};

    if (name !== undefined) updates.name = name;
    if (permissions !== undefined) updates.permissions = permissions;
    if (scope !== undefined) updates.scope = scope as ApiKeyScope;
    if (rateLimitWindowMs !== undefined) updates.rateLimitWindowMs = rateLimitWindowMs;
    if (rateLimitMaxRequests !== undefined) updates.rateLimitMaxRequests = rateLimitMaxRequests;
    if (expiresAt !== undefined) updates.expiresAt = new Date(expiresAt);
    if (isActive !== undefined) updates.isActive = isActive;

    const updated = await updateApiKey(id, updates);

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('PUT', '/api/developer/api-keys/[id]', 200, durationMs);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('PUT', '/api/developer/api-keys/[id]', 500, durationMs);

    const message = error instanceof Error ? error.message : 'Failed to update API key';
    const status = message.includes('not found') || message.includes('Invalid') ? 404 : 500;

    return NextResponse.json({ success: false, error: message }, { status });
  }
}

/**
 * DELETE /api/developer/api-keys/[id]
 * Delete an API key permanently.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;

    const rateLimitResult = rateLimit(getClientKey(request, `developer:api-keys:delete:${id}`), {
      windowMs: 60 * 1000,
      maxRequests: 10,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        { status: 429 }
      );
    }

    await deleteApiKey(id);

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('DELETE', '/api/developer/api-keys/[id]', 200, durationMs);

    return NextResponse.json({
      success: true,
      data: { message: 'API key deleted successfully' },
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('DELETE', '/api/developer/api-keys/[id]', 500, durationMs);

    const message = error instanceof Error ? error.message : 'Failed to delete API key';
    const status = message.includes('not found') ? 404 : 500;

    return NextResponse.json({ success: false, error: message }, { status });
  }
}

/**
 * POST /api/developer/api-keys/[id]/rotate
 * Rotate an API key (handled here as a special sub-action).
 * Note: The actual rotate endpoint is at /api/developer/api-keys/[id]/rotate,
 * but this handler also supports ?action=rotate query param as a fallback.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();

  try {
    const { id } = await params;
    const url = new URL(request.url);
    const action = url.searchParams.get('action');

    if (action !== 'rotate') {
      return NextResponse.json(
        { success: false, error: 'Use ?action=rotate to rotate an API key, or use POST /api/developer/api-keys/[id]/rotate' },
        { status: 400 }
      );
    }

    const rateLimitResult = rateLimit(getClientKey(request, `developer:api-keys:rotate:${id}`), {
      windowMs: 60 * 1000,
      maxRequests: 5,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        { status: 429 }
      );
    }

    const result = await rotateApiKey(id);

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('POST', '/api/developer/api-keys/[id]/rotate', 200, durationMs);

    return NextResponse.json({
      success: true,
      data: result.apiKey,
      key: result.key, // Only returned once on rotation
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('POST', '/api/developer/api-keys/[id]/rotate', 500, durationMs);

    const message = error instanceof Error ? error.message : 'Failed to rotate API key';
    const status = message.includes('not found') ? 404 : 500;

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
