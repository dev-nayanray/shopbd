import { NextRequest, NextResponse } from 'next/server';
import { createPortalSession } from '@/lib/billing';
import { observability } from '@/lib/observability';

/**
 * POST /api/billing/portal
 * Create a Stripe customer portal session for subscription management.
 *
 * Body: { tenantId, returnUrl?, configurationId? }
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const { tenantId, returnUrl, configurationId } = body;

    // Validate required fields
    if (!tenantId) {
      return NextResponse.json(
        { success: false, error: 'tenantId is required' },
        { status: 400 },
      );
    }

    const session = await createPortalSession({
      tenantId,
      returnUrl,
      configurationId,
    });

    observability.metrics.counter('billing.api.portal.success', 'Successful portal session creations', {});
    observability.measureApiResponse('POST', '/api/billing/portal', 200, Date.now() - startTime);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: session.id,
          url: session.url,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create portal session';

    observability.metrics.counter('billing.api.portal.error', 'Portal session creation errors', {});
    observability.measureApiResponse('POST', '/api/billing/portal', 500, Date.now() - startTime);

    if (message.includes('not found')) {
      return NextResponse.json(
        { success: false, error: message },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

/**
 * Handle CORS preflight requests.
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-Id',
      'Access-Control-Max-Age': '86400',
    },
  });
}
